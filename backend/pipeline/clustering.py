import logging
from typing import List, Dict, Any, Tuple
from backend.models.schemas import ClusterInfo
from backend.pipeline.rag_layer import get_model, compute_cosine_similarity

logger = logging.getLogger(__name__)

def check_duplicate_and_cluster(new_request_id: str, new_desc: str, existing_requests: List[Dict[str, Any]]) -> ClusterInfo:
    """
    Checks if the request is a duplicate of any existing request using embedding similarity.
    Threshold: cosine similarity > 0.80 is considered high similarity (near-duplicate).
    Returns ClusterInfo.
    """
    if not existing_requests:
        # First request in system
        return ClusterInfo(cluster_id=f"CLUST_{new_request_id}", is_duplicate=False, duplicate_of_id=None, similar_requests_count=0)
        
    model = get_model()
    new_desc_clean = new_desc.lower()
    
    # We will compute similarities
    best_score = 0.0
    best_match_id = None
    best_match_cluster = None
    similar_count = 0
    
    if model == "fallback":
        # Fallback to Jaccard word overlap
        query_words = set(new_desc_clean.split())
        for r in existing_requests:
            r_desc = r.get("description", "").lower()
            if not r_desc:
                continue
            r_words = set(r_desc.split())
            score = len(query_words.intersection(r_words)) / (len(query_words.union(r_words)) + 1e-8)
            
            # Count how many are loosely similar (> 0.40 word overlap)
            if score > 0.40:
                similar_count += 1
                
            if score > best_score:
                best_score = score
                best_match_id = r.get("id")
                best_match_cluster = r.get("cluster_info", {}).get("cluster_id") if isinstance(r.get("cluster_info"), dict) else getattr(r.get("cluster_info", None), "cluster_id", None)
                
        threshold = 0.70 # Jaccard threshold for duplicate
    else:
        # Use sentence-transformers
        try:
            texts = [r.get("description", "") for r in existing_requests]
            existing_ids = [r.get("id") for r in existing_requests]
            existing_clusters = [
                r.get("cluster_info").cluster_id if hasattr(r.get("cluster_info"), "cluster_id") 
                else r.get("cluster_info", {}).get("cluster_id") 
                for r in existing_requests
            ]
            
            new_emb = model.encode(new_desc, convert_to_numpy=True)
            existing_embs = model.encode(texts, convert_to_numpy=True)
            
            scores = compute_cosine_similarity(new_emb, existing_embs)
            
            for i, score in enumerate(scores):
                # Count loosely similar ones (> 0.50 cosine similarity)
                if score > 0.55:
                    similar_count += 1
                if score > best_score:
                    best_score = float(score)
                    best_match_id = existing_ids[i]
                    best_match_cluster = existing_clusters[i]
                    
            threshold = 0.80 # Cosine similarity threshold for duplicate
        except Exception as e:
            logger.error(f"Error in embedding clustering: {e}")
            threshold = 0.80
            
    is_duplicate = best_score >= threshold
    
    if is_duplicate and best_match_id:
        cluster_id = best_match_cluster or f"CLUST_{best_match_id}"
        logger.info(f"Request {new_request_id} is a DUPLICATE of {best_match_id} (Score: {best_score:.2f})")
        return ClusterInfo(
            cluster_id=cluster_id,
            is_duplicate=True,
            duplicate_of_id=best_match_id,
            similar_requests_count=similar_count
        )
    else:
        # Unique request, starts its own cluster
        cluster_id = f"CLUST_{new_request_id}"
        logger.info(f"Request {new_request_id} is UNIQUE (Max similarity: {best_score:.2f})")
        return ClusterInfo(
            cluster_id=cluster_id,
            is_duplicate=False,
            duplicate_of_id=None,
            similar_requests_count=similar_count
        )
