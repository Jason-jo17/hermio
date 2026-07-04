import os
from anthropic import Anthropic
import json

def check_compliance_with_llm(jurisdiction: str, content: str, rules: list) -> dict:
    """
    Uses Anthropic Claude to evaluate content against specific jurisdiction rules.
    """
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        print("Warning: ANTHROPIC_API_KEY not set in compliance-worker. Falling back to simple string matching.")
        return None

    try:
        client = Anthropic(api_key=api_key)
        
        system_prompt = (
            "You are a strict financial compliance officer evaluating investment research content. "
            "Your job is to check the provided content against a specific set of rules for a given jurisdiction. "
            "You must return ONLY a JSON object (no markdown, no extra text) with this exact schema: "
            "{ \"passed\": boolean, \"warnings\": [{\"rule_id\": string, \"message\": string}], \"errors\": [{\"rule_id\": string, \"message\": string}] }"
        )

        rules_text = "\n".join([f"- Rule {r['id']} ({r['severity']}): {r['message']}" for r in rules])
        
        user_prompt = f"""Jurisdiction: {jurisdiction}

Rules to enforce:
{rules_text}

Content to evaluate:
\"\"\"{content}\"\"\"

Evaluate the content. If a rule is violated, add it to 'errors' if it is an error rule, or 'warnings' if it is a warning rule.
Return ONLY valid JSON."""

        response = client.messages.create(
            model="claude-3-5-sonnet-latest",
            max_tokens=1000,
            temperature=0,
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}]
        )
        
        return json.loads(response.content[0].text)
    except Exception as e:
        print(f"LLM Compliance check failed: {e}")
        return None
