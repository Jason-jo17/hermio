from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from persona_generator import persona_gen
from mirofish_runner import mirofish_runner
import uvicorn
import httpx

app = FastAPI(title="FinTelligence MiroFish Worker")

class SimulationSpec(BaseModel):
    product_name: str
    prd_text: str
    agents_n: int = 1000
    rounds_n: int = 30
    report_id: Optional[str] = None
    webhook_url: Optional[str] = None

async def run_and_notify(spec: SimulationSpec):
    try:
        # 1. Generate Personas (Higher count for simulation)
        personas = persona_gen.generate_personas(spec.prd_text, n_personas=20)
        
        # 2. Run MiroFish swarm simulation
        sim_results = mirofish_runner.run_simulation(personas, rounds=spec.rounds_n)
        
        # 3. Combine results
        results = {
            "personas": personas,
            **sim_results
        }
        
        if spec.webhook_url and spec.report_id:
            async with httpx.AsyncClient() as client:
                await client.post(spec.webhook_url, json={"report_id": spec.report_id, "results": results, "status": "completed"})
    except Exception as e:
        print(f"Simulation error: {e}")
        if spec.webhook_url and spec.report_id:
            async with httpx.AsyncClient() as client:
                await client.post(spec.webhook_url, json={"report_id": spec.report_id, "error": str(e), "status": "failed"})

@app.post("/simulate")
async def run_simulation(spec: SimulationSpec, background_tasks: BackgroundTasks):
    try:
        if spec.webhook_url:
            background_tasks.add_task(run_and_notify, spec)
            return {"status": "accepted", "message": "Simulation started in background"}
        else:
            # Synchronous fallback
            personas = persona_gen.generate_personas(spec.prd_text, n_personas=20)
            sim_results = mirofish_runner.run_simulation(personas, rounds=spec.rounds_n)
            results = {
                "personas": personas,
                **sim_results
            }
            return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8002)

