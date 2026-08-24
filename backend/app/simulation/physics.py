import numpy as np

class CoolingSimulator:
    def __init__(self):
        # Default ambient temp in desert/hot climates
        self.default_t_ambient = 38.0
        self.default_t_surface = 52.0  # e.g., asphalt
        self.cell_area = 100.0  # 10m x 10m = 100 m²

    def compute_svf(self, current_shade: float, added_canopy_area: float, cell_area: float = 100.0) -> float:
        """
        Sky View Factor (SVF): fraction of visible sky.
        Ranges from 0 (completely blocked) to 1 (completely open sky).
        """
        existing_blockage = max(0.0, min(1.0, current_shade))
        added_blockage = max(0.0, min(1.0, added_canopy_area / cell_area))
        total_blockage = min(0.95, existing_blockage + added_blockage * (1.0 - existing_blockage))
        return max(0.05, 1.0 - total_blockage)

    def compute_delta_t(
        self,
        tree_count: int,
        canopy_area: float = 25.0,
        etf: float = 0.6,
        t_surface: float = 52.0,
        t_ambient: float = 38.0,
        current_shade: float = 0.15,
        cell_area: float = 100.0
    ) -> float:
        """
        ΔT = ETF × (1 − SVF_new) × (T_surface − T_ambient) × (TreeCount × A_canopy / Area(C_i))
        """
        added_canopy = tree_count * canopy_area
        svf_new = self.compute_svf(current_shade, added_canopy, cell_area)
        canopy_ratio = min(1.0, added_canopy / cell_area)
        temp_diff = max(0.0, t_surface - t_ambient)
        
        delta_t = etf * (1.0 - svf_new) * temp_diff * canopy_ratio
        return round(float(delta_t), 2)

    def compute_comfort_index(self, avg_delta_t: float) -> float:
        """
        Calculates percentage improvement in outdoor thermal comfort (PET / UTCI approximation).
        Every 1°C reduction delivers ~16-18% comfort improvement in extreme heat.
        """
        comfort = min(85.0, avg_delta_t * 17.5)
        return round(float(max(5.0, comfort)), 1)

    def compute_energy_savings(self, avg_delta_t: float, tree_count: int, cost_per_tree_cooling: float = 75.0) -> float:
        """
        Estimated annual avoided cooling-energy cost ($/year).
        Based on microclimate envelope cooling around buildings.
        """
        savings = tree_count * cost_per_tree_cooling * (1.0 + (avg_delta_t * 0.12))
        return round(float(savings), 2)
