use crate::{
    db,
    error::{AppError, AppResult},
    AppState,
};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct InventoryRow {
    pub id: String,
    pub name: String,
    pub category: String,
    pub quantity: i32,
    pub unit: String,
    pub location: String,
    pub expiry_date: Option<String>,
    pub reorder_threshold: Option<i32>,
    pub reorder_quantity: Option<i32>,
}

pub async fn list_items(state: &AppState) -> AppResult<Vec<InventoryRow>> {
    db::query_json(
        &state.db,
        "SELECT InventoryItem {
             id, name, category, quantity, unit, location,
             expiry_date := <str>.expiry_date,
             reorder_threshold, reorder_quantity
         }",
        &(),
    )
    .await
}

#[derive(Deserialize)]
pub struct CreateItemInput {
    pub name: String,
    pub category: String,
    pub quantity: i32,
    pub unit: String,
    pub location: String,
    pub expiry_date: Option<String>,
    pub reorder_threshold: Option<i32>,
    pub reorder_quantity: Option<i32>,
}

pub async fn create_item(state: &AppState, i: &CreateItemInput) -> AppResult<InventoryRow> {
    db::mutate_json(
        &state.db,
        "INSERT InventoryItem {
             name              := <str>$0,
             category          := <str>$1,
             quantity          := <int32>$2,
             unit              := <str>$3,
             location          := <str>$4,
             expiry_date       := <cal::local_date><str>$5 IF <bool>$8 ELSE <cal::local_date>{},
             reorder_threshold := <int32>$6 IF <bool>$9  ELSE <int32>{},
             reorder_quantity  := <int32>$7 IF <bool>$10 ELSE <int32>{}
         } { id, name, category, quantity, unit, location,
             expiry_date := <str>.expiry_date, reorder_threshold, reorder_quantity }",
        &(
            i.name.clone(),
            i.category.clone(),
            i.quantity,
            i.unit.clone(),
            i.location.clone(),
            i.expiry_date.clone().unwrap_or_default(),
            i.reorder_threshold.unwrap_or(0),
            i.reorder_quantity.unwrap_or(0),
            i.expiry_date.is_some(),
            i.reorder_threshold.is_some(),
            i.reorder_quantity.is_some(),
        ),
    )
    .await
}

#[derive(Deserialize)]
pub struct UpdateItemInput {
    pub quantity: Option<i32>,
    pub location: Option<String>,
    pub reorder_threshold: Option<i32>,
}

pub async fn update_item(
    state: &AppState,
    id: &str,
    u: &UpdateItemInput,
) -> AppResult<InventoryRow> {
    db::mutate_json(
        &state.db,
        "UPDATE InventoryItem FILTER .id = <uuid><str>$0
         SET {
             quantity          := <int32>$1 IF <bool>$4 ELSE .quantity,
             location          := <str>$2   IF <bool>$5 ELSE .location,
             reorder_threshold := <int32>$3 IF <bool>$6 ELSE .reorder_threshold
         } { id, name, category, quantity, unit, location,
             expiry_date := <str>.expiry_date, reorder_threshold, reorder_quantity }",
        &(
            id.to_string(),
            u.quantity.unwrap_or(0),
            u.location.clone().unwrap_or_default(),
            u.reorder_threshold.unwrap_or(0),
            u.quantity.is_some(),
            u.location.is_some(),
            u.reorder_threshold.is_some(),
        ),
    )
    .await
}

pub async fn delete_item(state: &AppState, id: &str) -> AppResult<()> {
    state
        .db
        .execute(
            "DELETE InventoryItem FILTER .id = <uuid><str>$0",
            &(id.to_string(),),
        )
        .await
        .map_err(AppError::Database)?;
    Ok(())
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ReorderRow {
    pub id: String,
    pub item_id: String,
    pub quantity: i32,
    pub status: String,
    pub created_at: String,
}

pub async fn create_reorder(
    state: &AppState,
    item_id: &str,
    quantity: i32,
) -> AppResult<ReorderRow> {
    db::mutate_json(
        &state.db,
        "INSERT ReorderRequest {
             item     := (SELECT InventoryItem FILTER .id = <uuid><str>$0 LIMIT 1),
             quantity := <int32>$1
         } { id, item_id := .item.id, quantity,
             status := <str>.status, created_at := <str>.created_at }",
        &(item_id.to_string(), quantity),
    )
    .await
}

pub async fn list_reorders(state: &AppState) -> AppResult<Vec<ReorderRow>> {
    db::query_json(
        &state.db,
        "SELECT ReorderRequest {
             id, item_id := .item.id, quantity,
             status := <str>.status, created_at := <str>.created_at
         }",
        &(),
    )
    .await
}

pub async fn alert_items(state: &AppState, expiry_warn_days: i64) -> AppResult<Vec<InventoryRow>> {
    db::query_json(
        &state.db,
        "SELECT InventoryItem {
             id, name, category, quantity, unit, location,
             expiry_date := <str>.expiry_date, reorder_threshold, reorder_quantity
         }
         FILTER (.reorder_threshold ?!= 0 AND .quantity <= .reorder_threshold)
             OR (EXISTS .expiry_date AND
                 .expiry_date <= (cal::to_local_date(datetime_current(), 'UTC')
                                  + <cal::date_duration><duration>
                                    (<str>(<int64>$0 * 86400) ++ 's')))",
        &(expiry_warn_days,),
    )
    .await
}

pub async fn pending_reorder_exists(state: &AppState, item_id: &str) -> bool {
    let result: Result<Option<String>, _> = state
        .db
        .query_single(
            "SELECT <str>(SELECT ReorderRequest
             FILTER .item.id = <uuid><str>$0 AND .status = ReorderStatus.Pending
             LIMIT 1).id",
            &(item_id.to_string(),),
        )
        .await;
    matches!(result, Ok(Some(_)))
}
