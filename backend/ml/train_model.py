from __future__ import annotations

import os

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split


def generate_dummy_data(row_count: int = 1000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    planned_progress = rng.uniform(5, 100, row_count)
    progress_gap = rng.uniform(-25, 35, row_count)
    actual_progress = np.clip(planned_progress - progress_gap, 0, 100)
    manpower_shortage = rng.integers(0, 21, row_count)
    equipment_breakdown_hours = rng.uniform(0, 12, row_count)
    weather_condition = rng.choice([0, 1, 2], size=row_count, p=[0.65, 0.25, 0.10])
    material_shortage = rng.integers(0, 2, row_count)

    df = pd.DataFrame(
        {
            "planned_progress": planned_progress,
            "actual_progress": actual_progress,
            "manpower_shortage": manpower_shortage,
            "equipment_breakdown_hours": equipment_breakdown_hours,
            "weather_condition": weather_condition,
            "material_shortage": material_shortage,
        }
    )

    df["is_delayed"] = (
        (df["planned_progress"] - df["actual_progress"] > 10)
        | (df["manpower_shortage"] > 8)
        | (df["equipment_breakdown_hours"] > 4)
        | (df["weather_condition"] >= 1)
        | (df["material_shortage"] == 1)
    ).astype(int)

    return df


def train_and_save_model() -> str:
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(script_dir, exist_ok=True)

    data = generate_dummy_data()
    feature_columns = [
        "planned_progress",
        "actual_progress",
        "manpower_shortage",
        "equipment_breakdown_hours",
        "weather_condition",
        "material_shortage",
    ]

    x_train, x_test, y_train, y_test = train_test_split(
        data[feature_columns],
        data["is_delayed"],
        test_size=0.2,
        random_state=42,
        stratify=data["is_delayed"],
    )

    model = RandomForestClassifier(n_estimators=200, random_state=42)
    model.fit(x_train, y_train)

    predictions = model.predict(x_test)
    accuracy = accuracy_score(y_test, predictions)
    print(f"Model accuracy: {accuracy:.4f}")

    model_path = os.path.join(script_dir, "delay_model.joblib")
    joblib.dump(model, model_path)
    print(f"Saved trained model to {model_path}")

    return model_path


if __name__ == "__main__":
    train_and_save_model()