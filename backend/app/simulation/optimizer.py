class MCDAOptimizer:
    def __init__(self, w1=0.4, w2=0.2, w3=0.25, w4=0.15):
        self.w1 = w1
        self.w2 = w2
        self.w3 = w3
        self.w4 = w4

    def score_cells(self, cells):
        return []

    def optimize(self, session, job_id, budget, species):
        return {}
