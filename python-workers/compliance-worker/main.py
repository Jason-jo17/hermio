from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
import uvicorn
from rules import JURISDICTION_RULES
from llm_checker import check_compliance_with_llm

app = FastAPI(title="FinTelligence Compliance Worker")

class ComplianceCheckSpec(BaseModel):
    jurisdiction: str
    content: str
    resource_type: str

@app.post("/check")
async def check_compliance(spec: ComplianceCheckSpec):
    try:
        jurisdiction = spec.jurisdiction if spec.jurisdiction in JURISDICTION_RULES else "US"
        rules = JURISDICTION_RULES.get(jurisdiction, [])
        
        results = {
            "passed": True,
            "warnings": [],
            "errors": [],
            "rule_pack_version": "2024.1.0"
        }
        
        content_lower = spec.content.lower()
        
        # Try LLM check first
        llm_results = check_compliance_with_llm(jurisdiction, spec.content, rules)
        if llm_results is not None:
            llm_results["rule_pack_version"] = "2024.1.0-llm"
            return llm_results
            
        # Fallback to string matching
        for rule in rules:
            for pattern in rule["pattern"]:
                if pattern.lower() in content_lower:
                    if rule["severity"] == "error":
                        results["passed"] = False
                        results["errors"].append({
                            "rule_id": rule["id"],
                            "message": rule["message"]
                        })
                    else:
                        results["warnings"].append({
                            "rule_id": rule["id"],
                            "message": rule["message"]
                        })
            
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8003)
