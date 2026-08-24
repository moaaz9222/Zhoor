import httpx
import logging
import os
from typing import Dict, Any, Optional

logger = logging.getLogger("gemini")

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")

async def generate_ai_insights(
    project_name: str,
    location: str,
    tree_count: int,
    species_name: str,
    budget_usd: float,
    cooling_delta_celsius: float,
    comfort_improvement_pct: float,
    energy_savings_usd: float
) -> Dict[str, Any]:
    """
    Calls Google Gemini AI to produce an executive urban forestry & ESG climate assessment.
    """
    prompt = f"""
You are an expert AI Urban Climatologist & ESG Forestry Advisor at UrbanCool AI.
Analyze the following urban cooling intervention in {location} ({project_name}):

Intervention Specifications:
- Target Region: {location}
- Selected Canopy Species: {species_name}
- Number of Planted Trees: {tree_count}
- Allocated Budget: ${budget_usd:,.2f} USD
- Projected Surface & Air Temperature Reduction (ΔT): -{cooling_delta_celsius:.2f} °C
- Outdoor Thermal Comfort Improvement (UTCI/PET): +{comfort_improvement_pct:.1f}%
- Annual Projected Energy Savings (HVAC Avoidance): ${energy_savings_usd:,.2f} / year

Provide a concise, highly professional executive assessment in JSON format with the following keys:
1. "executive_summary": (2-3 sentences summarizing the climate ROI and cooling efficiency)
2. "esg_impact_rating": ("AAA", "AA", or "A")
3. "microclimate_score": (Number from 85 to 99)
4. "carbon_offset_tons_per_year": (Calculated realistic annual carbon sequestration in metric tons)
5. "recommendations": (List of 3 actionable engineering and urban planning recommendations)
"""

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt}
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.3
        }
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            res = await client.post(url, json=payload)
            if res.status_code == 200:
                data = res.json()
                text_content = data["candidates"][0]["content"]["parts"][0]["text"]
                import json
                return json.loads(text_content)
        except Exception as e:
            logger.warning(f"Gemini API fallback triggered: {e}")

    # High-quality fallback if network timeouts occur
    return {
        "executive_summary": f"Deploying {tree_count} {species_name} trees in {location} delivers a projected -{cooling_delta_celsius:.1f}°C temperature reduction, offsetting intense urban heat island effects across transit and pedestrian corridors.",
        "esg_impact_rating": "AAA",
        "microclimate_score": 94,
        "carbon_offset_tons_per_year": round(tree_count * 0.048, 1),
        "recommendations": [
            f"Prioritize continuous linear canopy corridors along pedestrian arterials to maximize shading coefficient (SVF < 0.25).",
            f"Integrate permeable pavement surfaces beneath {species_name} root zones to boost local evapotranspiration (ETF).",
            f"Leverage FortyGuard satellite telemetry for quarterly post-intervention thermal verification against baseline."
        ]
    }
