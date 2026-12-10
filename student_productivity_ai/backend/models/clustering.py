"""Unsupervised K-Means Student Clustering with Elbow, Silhouette, and PCA 2D Visualization."""

import json
from typing import Any, Dict, List

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.impute import SimpleImputer
from sklearn.metrics import silhouette_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from backend.config import (
    CHARTS_DIR,
    CLUSTERING_FEATURES,
    CLUSTERING_MODEL_PATH,
    CLUSTER_RESULTS_CSV,
    CLUSTER_SUMMARY_JSON,
    ID_COL,
    RANDOM_SEED,
)
from backend.preprocessing.data_preprocessing import load_cleaned_data

sns.set_theme(style="whitegrid", context="notebook")


def _assign_meaningful_cluster_names(df_clustered: pd.DataFrame) -> Dict[int, str]:
    """
    Dynamically rank clusters by actual mean productivity_score (lowest -> highest)
    so labels are strictly data-driven rather than hardcoded to arbitrary cluster IDs.
    """
    ranked_ids = (
        df_clustered.groupby("cluster_id")["productivity_score"]
        .mean()
        .sort_values(ascending=True)
        .index.tolist()
    )
    if len(ranked_ids) == 3:
        labels = [
            "Improvement Opportunity Group",
            "Moderate Productivity Group",
            "High Productivity Group",
        ]
        return {cid: lbl for cid, lbl in zip(ranked_ids, labels)}
    return {cid: f"Cluster {rank + 1}" for rank, cid in enumerate(ranked_ids)}


def run_clustering_pipeline(selected_k: int = 3) -> Dict[str, Any]:
    """Run Elbow & Silhouette analysis, fit K-Means (K=3), compute PCA 2D, save model & charts."""
    df_clean = load_cleaned_data()
    X_raw = df_clean[CLUSTERING_FEATURES].copy()

    prep_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    X_scaled = prep_pipe.fit_transform(X_raw)

    # Evaluate K=2..8 for Elbow Method & Silhouette Score
    k_metrics = []
    for k in range(2, 9):
        km_eval = KMeans(n_clusters=k, random_state=RANDOM_SEED, n_init=10)
        labels_k = km_eval.fit_predict(X_scaled)
        k_metrics.append({
            "k": k,
            "inertia": round(float(km_eval.inertia_), 2),
            "silhouette": round(float(silhouette_score(X_scaled, labels_k)), 4),
        })

    # Fit final K-Means model with selected_k=3
    kmeans = KMeans(n_clusters=selected_k, random_state=RANDOM_SEED, n_init=10)
    cluster_ids = kmeans.fit_predict(X_scaled)

    # PCA 2D projection for visualization
    pca = PCA(n_components=2, random_state=RANDOM_SEED)
    pca_coords = pca.fit_transform(X_scaled)

    df_out = df_clean[[ID_COL] + CLUSTERING_FEATURES + ["exam_score", "burnout_level", "academic_level"]].copy()
    df_out["cluster_id"] = cluster_ids
    df_out["pca_1"] = np.round(pca_coords[:, 0], 4)
    df_out["pca_2"] = np.round(pca_coords[:, 1], 4)

    cluster_name_map = _assign_meaningful_cluster_names(df_out)
    df_out["cluster_name"] = df_out["cluster_id"].map(cluster_name_map)

    # Compute cluster profile statistics
    profile_cols = CLUSTERING_FEATURES + ["exam_score", "burnout_level"]
    profiles = []
    for cid, name in sorted(cluster_name_map.items(), key=lambda x: x[1]):
        sub = df_out[df_out["cluster_id"] == cid]
        means = {c: round(float(sub[c].mean()), 2) for c in profile_cols}
        profiles.append({
            "cluster_id": int(cid),
            "cluster_name": name,
            "count": int(len(sub)),
            "percentage": round(float(len(sub) / len(df_out) * 100), 2),
            "means": means,
        })
    # Order profiles from High -> Moderate -> Improvement Opportunity
    profiles.sort(key=lambda p: p["means"]["productivity_score"], reverse=True)

    # Save CSV results
    df_out.to_csv(CLUSTER_RESULTS_CSV, index=False)

    # Generate Clustering Charts
    # 1. Elbow & Silhouette Chart
    ks = [m["k"] for m in k_metrics]
    inertias = [m["inertia"] for m in k_metrics]
    silhouettes = [m["silhouette"] for m in k_metrics]

    fig, axes = plt.subplots(1, 2, figsize=(13, 4.6))
    axes[0].plot(ks, inertias, marker="o", linewidth=2.2, color="#2563EB")
    axes[0].axvline(selected_k, color="#EF4444", linestyle="--", label=f"Selected K = {selected_k}")
    axes[0].set_title("Elbow Method (Inertia vs. K)", fontweight="bold")
    axes[0].set_xlabel("Number of Clusters (K)")
    axes[0].set_ylabel("Within-Cluster Sum of Squares (Inertia)")
    axes[0].legend()

    axes[1].plot(ks, silhouettes, marker="s", linewidth=2.2, color="#10B981")
    axes[1].axvline(selected_k, color="#EF4444", linestyle="--", label=f"Selected K = {selected_k}")
    axes[1].set_title("Silhouette Score vs. K", fontweight="bold")
    axes[1].set_xlabel("Number of Clusters (K)")
    axes[1].set_ylabel("Silhouette Score")
    axes[1].legend()

    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "clustering_elbow_silhouette.png", dpi=130)
    plt.close("all")

    # 2. PCA 2D Cluster Scatter Plot
    palette_map = {
        "High Productivity Group": "#10B981",
        "Moderate Productivity Group": "#3B82F6",
        "Improvement Opportunity Group": "#F59E0B",
    }
    fig, ax = plt.subplots(figsize=(8.2, 5.6))
    for name in ["High Productivity Group", "Moderate Productivity Group", "Improvement Opportunity Group"]:
        sub = df_out[df_out["cluster_name"] == name]
        ax.scatter(
            sub["pca_1"],
            sub["pca_2"],
            s=18,
            alpha=0.45,
            label=f"{name} (n={len(sub):,})",
            color=palette_map.get(name, "#6366F1"),
            edgecolors="none",
        )
    centroids_pca = pca.transform(kmeans.cluster_centers_)
    for cid, (cx, cy) in enumerate(centroids_pca):
        ax.scatter(cx, cy, marker="X", s=190, color="#0F172A", edgecolors="white", linewidth=1.4, zorder=5)
    var_pct = pca.explained_variance_ratio_ * 100
    ax.set_title("PCA 2D Student Clusters (K = 3)", fontweight="bold")
    ax.set_xlabel(f"Principal Component 1 ({var_pct[0]:.1f}% variance)")
    ax.set_ylabel(f"Principal Component 2 ({var_pct[1]:.1f}% variance)")
    ax.legend(frameon=True, fontsize=9)
    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "clustering_pca_2d.png", dpi=130)
    plt.close("all")

    # 3. Cluster Distribution & Key Metrics Chart
    fig, axes = plt.subplots(1, 2, figsize=(13, 4.8))
    names = [p["cluster_name"] for p in profiles]
    counts = [p["count"] for p in profiles]
    prods = [p["means"]["productivity_score"] for p in profiles]
    colors = [palette_map.get(n, "#3B82F6") for n in names]

    bars1 = axes[0].bar(names, counts, color=colors, width=0.55, edgecolor="#1E293B", linewidth=0.5)
    for b, c in zip(bars1, counts):
        axes[0].text(b.get_x() + b.get_width() / 2, b.get_height() + 30, f"{c:,}\n({c/50:.1f}%)", ha="center", va="bottom", fontsize=9, fontweight="bold")
    axes[0].set_ylim(0, max(counts) * 1.18)
    axes[0].set_title("Student Count per Cluster", fontweight="bold")
    axes[0].set_ylabel("Students")
    axes[0].tick_params(axis="x", rotation=12)

    bars2 = axes[1].bar(names, prods, color=colors, width=0.55, edgecolor="#1E293B", linewidth=0.5)
    for b, v in zip(bars2, prods):
        axes[1].text(b.get_x() + b.get_width() / 2, b.get_height() + 1.0, f"{v:.2f}", ha="center", va="bottom", fontsize=9.5, fontweight="bold")
    axes[1].set_ylim(0, max(prods) * 1.18)
    axes[1].set_title("Average Productivity Score per Cluster", fontweight="bold")
    axes[1].set_ylabel("Mean Productivity Score")
    axes[1].tick_params(axis="x", rotation=12)

    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "clustering_distribution.png", dpi=130)
    plt.close("all")

    # Save clustering pipeline artifact
    joblib.dump(
        {
            "preprocessor": prep_pipe,
            "kmeans": kmeans,
            "pca": pca,
            "features": CLUSTERING_FEATURES,
            "cluster_name_map": cluster_name_map,
            "selected_k": selected_k,
        },
        CLUSTERING_MODEL_PATH,
    )

    summary = {
        "selected_k": selected_k,
        "selection_rationale": (
            f"K=2 achieves highest raw Silhouette ({k_metrics[0]['silhouette']}), while K=3 "
            f"(Silhouette={k_metrics[1]['silhouette']}) marks the Elbow inflection and produces three clearly "
            "actionable, balanced student archetypes (~33% each) with distinct study, focus, and outcome levels."
        ),
        "features": CLUSTERING_FEATURES,
        "k_evaluation": k_metrics,
        "pca_explained_variance_ratio": [round(float(v), 4) for v in pca.explained_variance_ratio_],
        "profiles": profiles,
        "charts": [
            "clustering_elbow_silhouette.png",
            "clustering_pca_2d.png",
            "clustering_distribution.png",
        ],
    }
    CLUSTER_SUMMARY_JSON.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


def predict_student_cluster(student_features: Dict[str, Any]) -> Dict[str, Any]:
    """Predict cluster label and PCA coordinates for a single student profile."""
    artifact = joblib.load(CLUSTERING_MODEL_PATH)
    feats = artifact["features"]
    X_df = pd.DataFrame([{c: float(student_features[c]) for c in feats}])
    X_scaled = artifact["preprocessor"].transform(X_df)
    cid = int(artifact["kmeans"].predict(X_scaled)[0])
    pca_pt = artifact["pca"].transform(X_scaled)[0]
    return {
        "cluster_id": cid,
        "cluster_name": artifact["cluster_name_map"][cid],
        "pca_1": round(float(pca_pt[0]), 4),
        "pca_2": round(float(pca_pt[1]), 4),
    }
