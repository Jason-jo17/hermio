# FinTelligence Webhook Architecture

This document outlines the asynchronous architecture used to decouple the long-running Python workers (Backtesting, Crowd Simulation) from the Next.js Vercel frontend.

## The Problem
Vercel serverless functions (which power Next.js API routes) have strict timeout limits (typically 10-60 seconds depending on the plan). Complex financial operations like `vectorbt` backtests or 1,000-agent ABIDES/MiroFish simulations can take several minutes to run. If Next.js awaits these HTTP requests synchronously, the request will timeout, resulting in a 504 Gateway Timeout error for the user.

## The Solution: Asynchronous Fire-and-Forget
We utilize an asynchronous webhook pattern. 

1. **Trigger:** The Next.js API route sends a POST request to the Python worker containing the job specification and a `webhook_url`.
2. **Acceptance:** The Python worker (FastAPI) places the job on a background thread (`BackgroundTasks`) and immediately returns a `202 Accepted` response.
3. **Execution:** Next.js closes its connection, saving compute time and avoiding timeouts. The Python worker computes the heavy workload in the background.
4. **Callback (Webhook):** Once the worker finishes, it makes an HTTP POST request back to the Next.js `webhook_url` with the payload (results or error).
5. **Persistence:** The Next.js webhook route updates the Supabase Postgres database.
6. **Frontend Update:** The frontend, which has been polling or subscribing to Supabase Realtime for database changes, sees the status flip to `completed` and renders the results.

## Sequence Diagram

```mermaid
sequenceDiagram
    participant Client as Next.js Frontend (Browser)
    participant NextAPI as Next.js API Route (/api/research/[id]/simulate)
    participant DB as Postgres (Supabase)
    participant Worker as Python FastAPI Worker (MiroFish)
    participant Webhook as Next.js Webhook (/api/webhook/mirofish)

    Client->>NextAPI: POST Start Simulation
    NextAPI->>DB: Update status to "running"
    
    NextAPI->>Worker: POST /simulate (includes webhook_url)
    Note over Worker: Adds run_and_notify() to BackgroundTasks
    Worker-->>NextAPI: 202 Accepted ("Simulation started in background")
    
    NextAPI-->>Client: 202 Accepted
    Note over Client: Client starts polling DB (or Realtime subscription)
    
    Note over Worker: Long-running simulation (e.g., 2 minutes) executes...
    
    Worker->>Webhook: POST results to webhook_url
    Webhook->>DB: Update status to "completed" & save results_json
    Webhook-->>Worker: 200 OK
    
    Client->>DB: Poll for status
    DB-->>Client: Status is "completed", here is results_json
    Note over Client: Renders data!
```

## Implementation Details

### Next.js Trigger Example
```typescript
// Important: Catch the promise, do not await it!
fetch(`${workerUrl}/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        ...spec,
        webhook_url: `https://fintelligence.com/api/webhook/mirofish`
    }),
}).catch(err => console.error("Failed to trigger worker:", err));

return NextResponse.json({ status: "running" }, { status: 202 });
```

### FastAPI Worker Example
```python
async def run_and_notify(spec: SimulationSpec):
    try:
        # Heavy computation
        results = run_heavy_simulation(spec)
        
        # Webhook callback
        if spec.webhook_url:
            async with httpx.AsyncClient() as client:
                await client.post(spec.webhook_url, json={"results": results, "status": "completed"})
    except Exception as e:
        if spec.webhook_url:
            async with httpx.AsyncClient() as client:
                await client.post(spec.webhook_url, json={"error": str(e), "status": "failed"})

@app.post("/simulate")
async def run_simulation(spec: SimulationSpec, background_tasks: BackgroundTasks):
    # Add to background thread and return immediately
    background_tasks.add_task(run_and_notify, spec)
    return {"status": "accepted"}
```

## Security Considerations
In a true production environment, webhook callbacks should be secured to prevent malicious actors from spoofing "completed" jobs:
1. **Shared Secret Signature (HMAC):** The Python worker should sign the payload using a shared secret (e.g., `WEBHOOK_SECRET`). The Next.js webhook route should verify this signature before updating the database.
2. **Internal Networking:** If deployed on AWS ECS or a VPC, webhook routes can be restricted to only accept traffic from internal VPC IP addresses.
