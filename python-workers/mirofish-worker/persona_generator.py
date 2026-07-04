import os
import json
from anthropic import Anthropic
from typing import List, Dict

class PersonaGenerator:
    def __init__(self, model: str = "claude-3-haiku-20240307"):
        self.model = model

    def generate_personas(self, product_desc: str, n_personas: int = 10) -> List[Dict]:
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            print("Warning: ANTHROPIC_API_KEY not set in MiroFish worker. Falling back to mock generator.")
            return self._generate_mock_personas(product_desc, n_personas)
            
        try:
            client = Anthropic(api_key=api_key)
            
            system_prompt = (
                "You are a market researcher generating diverse buyer personas for a product/stock thesis. "
                "You must return ONLY a JSON array of personas (no markdown, no extra text) with this exact schema:\n"
                "[ {\n"
                "  \"id\": number,\n"
                "  \"name\": string,\n"
                "  \"bio\": string,\n"
                "  \"demographics\": {\"age\": number, \"location\": string, \"income\": string},\n"
                "  \"price_sensitivity\": number (float between 0 and 1, where 1 is highly price-sensitive)\n"
                "} ]"
            )
            
            user_prompt = f"Generate {n_personas} diverse personas analyzing or reacting to this product/stock thesis: \"{product_desc}\"."
            
            response = client.messages.create(
                model=self.model,
                max_tokens=2000,
                temperature=0.7,
                system=system_prompt,
                messages=[{"role": "user", "content": user_prompt}]
            )
            
            return json.loads(response.content[0].text)
        except Exception as e:
            print(f"Failed to generate personas via Claude: {e}. Falling back to mocks.")
            return self._generate_mock_personas(product_desc, n_personas)

    def _generate_mock_personas(self, product_desc: str, n_personas: int = 10) -> List[Dict]:
        personas = []
        names = ["Aarav", "Olivia", "Hiroshi", "Elena", "Marcus", "Priya", "Carlos", "Fatima", "Emma", "John"]
        bios = [
            "Risk-averse long-term investor focused on fundamentals.",
            "Speculative retail trader trying to capture short-term momentum.",
            "Macro hedge fund manager with a global risk mandate.",
            "Passive index investor concerned about sector bubble risk.",
            "Quantitative strategist focused on statistical arbitrage.",
            "Value investor searching for intrinsic safety margins.",
            "Growth investor targeting high beta disruptive tech.",
            "ESG researcher evaluating compliance and carbon footprint.",
            "Dividend growth investor seeking steady cash flows.",
            "Day trader utilizing momentum indicators and charts."
        ]
        
        for i in range(n_personas):
            personas.append({
                "id": i,
                "name": names[i % len(names)] + f" ({i})",
                "bio": bios[i % len(bios)],
                "demographics": {
                    "age": 22 + (i * 7) % 50,
                    "location": "Global Focus" if i % 2 == 0 else "Domestic Focus",
                    "income": "High" if i % 3 == 0 else "Medium"
                },
                "price_sensitivity": round(0.1 + (i * 0.17) % 0.8, 2)
            })
        return personas

persona_gen = PersonaGenerator()
