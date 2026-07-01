import json
from langgraph.graph import StateGraph, END

# Import agents — use try/except for both absolute and relative import styles
try:
    from backend.agents.symptom_analyzer import symptom_analyzer_agent
    from backend.agents.literature_agent import literature_agent
    from backend.agents.case_matcher import case_matcher_agent
    from backend.agents.treatment_agent import treatment_agent
    from backend.agents.summarizer_agent import summarizer_agent
    from backend.agents.conversation_extractor import conversation_extractor_agent
    from backend.agents.report_reader import report_reader_agent
    from backend.agents.final_diagnosis_agent import final_diagnosis_agent
except ImportError:
    from agents.symptom_analyzer import symptom_analyzer_agent
    from agents.literature_agent import literature_agent
    from agents.case_matcher import case_matcher_agent
    from agents.treatment_agent import treatment_agent
    from agents.summarizer_agent import summarizer_agent
    from agents.conversation_extractor import conversation_extractor_agent
    from agents.report_reader import report_reader_agent
    from agents.final_diagnosis_agent import final_diagnosis_agent


# -------------------------------
# Orchestrator Graph
# -------------------------------
def build_orchestrator_graph():
    graph = StateGraph(dict)

    # Add agents as nodes (7 agents total)
    graph.add_node("conversation_extractor", conversation_extractor_agent)
    graph.add_node("report_reader", report_reader_agent)
    graph.add_node("symptom_analyzer", symptom_analyzer_agent)
    graph.add_node("literature_agent", literature_agent)
    graph.add_node("case_matcher", case_matcher_agent)
    graph.add_node("treatment_agent", treatment_agent)
    graph.add_node("summarizer_agent", summarizer_agent)
    graph.add_node("final_diagnosis_agent", final_diagnosis_agent)

    # Flow:
    # Conversation Extractor → Report Reader → Symptom Analyzer →
    # Literature Agent → Case Matcher → Treatment Agent →
    # Summarizer Agent → Final Diagnosis Agent → End

    graph.set_entry_point("conversation_extractor")
    graph.add_edge("conversation_extractor", "report_reader")
    graph.add_edge("report_reader", "symptom_analyzer")
    graph.add_edge("symptom_analyzer", "literature_agent")
    graph.add_edge("literature_agent", "case_matcher")
    graph.add_edge("case_matcher", "treatment_agent")
    graph.add_edge("treatment_agent", "summarizer_agent")
    graph.add_edge("summarizer_agent", "final_diagnosis_agent")
    graph.add_edge("final_diagnosis_agent", END)

    return graph.compile()
