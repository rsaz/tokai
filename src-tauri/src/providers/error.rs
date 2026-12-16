//! Why a provider could not be read. `Missing` means not set up; every other
//! kind is a failure of something that is set up.

use std::fmt;

#[derive(Debug, Clone)]
pub(crate) enum ProviderError {
    Io(String),
    Parse(String),
    Missing(String),
    Auth(String),
    /// The service could not be reached at all (no name lookup, no
    /// connection): set up and fine, only this computer is offline (#145).
    Offline(String),
}

impl fmt::Display for ProviderError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Io(m) | Self::Parse(m) | Self::Missing(m) | Self::Auth(m) | Self::Offline(m) => {
                write!(f, "{m}")
            }
        }
    }
}
