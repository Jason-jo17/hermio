from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from vectorbt_runner import run_vectorbt_backtest
import uvicorn
import httpx

app = FastAPI(title="FinTelligence Backtest Worker")

class BacktestSpec(BaseModel):
    universe: List[str]
    start_date: str
    end_date: str
    initial_capital: float = 100000.0
    signals: Optional[Dict[str, Any]] = None
    engine: str = "vectorbt"
    report_id: Optional[str] = None
    webhook_url: Optional[str] = None

async def run_and_notify(spec: BacktestSpec):
    try:
        if spec.engine == "vectorbt":
            results = run_vectorbt_backtest(spec.dict())
        else:
            raise ValueError(f"Engine {spec.engine} not implemented")
            
        if spec.webhook_url and spec.report_id:
            async with httpx.AsyncClient() as client:
                await client.post(spec.webhook_url, json={"report_id": spec.report_id, "results": results, "status": "completed"})
    except Exception as e:
        print(f"Backtest error: {e}")
        if spec.webhook_url and spec.report_id:
            async with httpx.AsyncClient() as client:
                await client.post(spec.webhook_url, json={"report_id": spec.report_id, "error": str(e), "status": "failed"})

@app.post("/run-backtest")
async def run_backtest(spec: BacktestSpec, background_tasks: BackgroundTasks):
    try:
        if spec.webhook_url:
            background_tasks.add_task(run_and_notify, spec)
            return {"status": "accepted", "message": "Backtest started in background"}
        else:
            # Synchronous fallback
            if spec.engine == "vectorbt":
                results = run_vectorbt_backtest(spec.dict())
                return results
            else:
                raise HTTPException(status_code=400, detail=f"Engine {spec.engine} not implemented yet")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)

