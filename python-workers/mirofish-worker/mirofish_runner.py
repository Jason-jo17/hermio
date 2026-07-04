# python-workers/mirofish-worker/mirofish_runner.py
import random
import os
import numpy as np
from typing import List, Dict, Any

class MiroFishRunner:
    def __init__(self):
        pass

    def run_simulation(self, personas: List[Dict], rounds: int = 30) -> Dict[str, Any]:
        """
        Simulates a multi-agent interaction over N rounds.
        Models social influence networks, narrative spreads, and coalition formations.
        """
        n_agents = len(personas)
        if n_agents == 0:
            return {
                "sentiment_timeline": [0.5] * rounds,
                "emergent_themes": ["No data"],
                "coalitions": ["No coalitions"],
                "final_sentiment": 0.5
            }

        # Initialize sentiment based on price sensitivity (invert sensitivity for bullishness)
        current_sentiment = np.array([1.0 - float(p.get('price_sensitivity', 0.5)) for p in personas])
        
        sentiment_history = []
        
        # Social network adjacency matrix representing influence weight
        influence_matrix = np.zeros((n_agents, n_agents))
        for i in range(n_agents):
            for j in range(n_agents):
                if i == j:
                    influence_matrix[i][j] = 0.5  # Self-influence
                else:
                    # Basic similarity influence check
                    p_i = personas[i]
                    p_j = personas[j]
                    sim = 1.0
                    if p_i.get("demographics", {}).get("location") == p_j.get("demographics", {}).get("location"):
                        sim += 0.2
                    if abs(p_i.get("demographics", {}).get("age", 30) - p_j.get("demographics", {}).get("age", 30)) < 10:
                        sim += 0.2
                    influence_matrix[i][j] = sim / 10.0
            
            # Normalize row
            row_sum = np.sum(influence_matrix[i])
            if row_sum > 0:
                influence_matrix[i] /= row_sum

        # Run simulation rounds
        for r in range(rounds):
            # 1. Social Influence
            social_influence = np.dot(influence_matrix, current_sentiment)
            
            # 2. Market shocks/external news influence
            macro_trend = np.sin(r / 5.0) * 0.02  # oscillating market cycles
            random_shock = np.random.normal(0, 0.02)
            
            # 3. Update agent sentiments
            current_sentiment = np.clip(
                current_sentiment * 0.7 + social_influence * 0.3 + macro_trend + random_shock, 
                0.0, 
                1.0
            )
            
            sentiment_history.append(float(np.mean(current_sentiment)))

        # Coalition formation based on final sentiment clustering
        bull_group = []
        bear_group = []
        cautious_group = []
        
        for i, s in enumerate(current_sentiment):
            name = personas[i].get("name", f"Agent {i}")
            if s > 0.6:
                bull_group.append(name)
            elif s < 0.4:
                bear_group.append(name)
            else:
                cautious_group.append(name)

        coalitions = []
        if len(bull_group) > 0:
            coalitions.append(f"Bullish Syndicate: {len(bull_group)} agents active ({', '.join(bull_group[:2])}...)")
        if len(bear_group) > 0:
            coalitions.append(f"Bearish Coalition: {len(bear_group)} agents active ({', '.join(bear_group[:2])}...)")
        if len(cautious_group) > 0:
            coalitions.append(f"Risk-Off Observers: {len(cautious_group)} agents active ({', '.join(cautious_group[:2])}...)")

        # Determine emergent themes using Anthropic LLM or fallback
        avg_final = float(np.mean(current_sentiment))
        anthropic_key = os.environ.get("ANTHROPIC_API_KEY")
        emergent_themes = []
        
        if anthropic_key:
            try:
                import anthropic
                client = anthropic.Anthropic(api_key=anthropic_key)
                
                prompt = f"""
You are an expert market simulation analyzer.
I ran an agent-based crowd simulation (MiroFish) with {n_agents} diverse investor personas.
The final average bullish sentiment score across the crowd was {avg_final:.2f} (0=bearish, 1=bullish).
The prominent coalitions that formed were:
{chr(10).join(coalitions)}

Based on this specific demographic makeup and the resulting sentiment, please generate exactly 3 highly realistic, nuanced "Emergent Market Narrative Themes".
Return ONLY the 3 themes, separated by newlines, with no bullet points or extra text.
"""
                response = client.messages.create(
                    model="claude-3-haiku-20240307",
                    max_tokens=100,
                    system="You are an expert market narrative analyzer.",
                    messages=[
                        {"role": "user", "content": prompt}
                    ]
                )
                themes_text = response.content[0].text
                emergent_themes = [t.strip().lstrip('-').lstrip('1234567890.').strip() for t in themes_text.strip().split('\n') if t.strip()]
                emergent_themes = emergent_themes[:4]
            except Exception as e:
                print(f"Failed to generate dynamic themes with Anthropic: {e}")
                emergent_themes = []
                
        # Fallback if Anthropic fails or key is missing
        if not emergent_themes or len(emergent_themes) < 3:
            if avg_final > 0.6:
                emergent_themes = ["Retail Momentum Surge", "Earnings Surprise", "FOMO Capitulation"]
            elif avg_final < 0.4:
                emergent_themes = ["SEC Regulatory Clampdown", "Liquidity Squeeze", "Safe Haven Rotation"]
            else:
                emergent_themes = ["High Beta Volatility", "Inflationary Hedge", "DeFi Arbitrage"]
            random.shuffle(emergent_themes)

        return {
            "sentiment_timeline": sentiment_history,
            "emergent_themes": emergent_themes[:4],
            "coalitions": coalitions,
            "final_sentiment": float(avg_final)
        }

mirofish_runner = MiroFishRunner()
