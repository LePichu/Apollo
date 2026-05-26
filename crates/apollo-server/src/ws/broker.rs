//! tokio::broadcast hub.  All server → browser events flow through here.

use apollo_common::ServerEvent;
use std::sync::Arc;
use tokio::sync::broadcast;

pub type EventSender = broadcast::Sender<Arc<ServerEvent>>;
pub type EventReceiver = broadcast::Receiver<Arc<ServerEvent>>;

pub fn new_channel(capacity: usize) -> (EventSender, EventReceiver) {
    broadcast::channel(capacity)
}
