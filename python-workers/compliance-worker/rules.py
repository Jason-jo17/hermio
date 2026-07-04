# python-workers/compliance-worker/rules.py

JURISDICTION_RULES = {
    "US": [
        {
            "id": "SEC_MISLEADING",
            "pattern": ["guaranteed return", "no risk", "profit guaranteed"],
            "message": "Potential violation of SEC/FINRA misleading statements rule.",
            "severity": "error"
        },
        {
            "id": "SEC_DISCLOSURE",
            "pattern": ["past performance", "results"],
            "message": "Missing mandatory 'Past performance is not indicative of future results' disclosure.",
            "severity": "warning"
        }
    ],
    "India": [
        {
            "id": "SEBI_IA_REG",
            "pattern": ["guaranteed return", "fixed profit"],
            "message": "Potential violation of SEBI Investment Adviser Regulations (2013) regarding guaranteed returns.",
            "severity": "error"
        },
        {
            "id": "SEBI_KYC_DISC",
            "pattern": ["investment"],
            "message": "SEBI requires explicit risk disclosure: 'Investments in securities market are subject to market risks.'",
            "severity": "warning"
        }
    ],
    "EU": [
        {
            "id": "MIFID_II_DISC",
            "pattern": ["guaranteed"],
            "message": "Violation of MiFID II requirement for fair, clear and not misleading information.",
            "severity": "error"
        },
        {
            "id": "ESMA_RISK_WARN",
            "pattern": ["leverage", "cfd"],
            "message": "ESMA requires specific risk warnings for complex/leveraged products.",
            "severity": "warning"
        }
    ]
}
