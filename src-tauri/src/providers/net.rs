//! A request that never reached its service, told apart from one the service
//! answered badly (#145): after a wake from sleep the network can take a few
//! seconds to come back, and that is not a problem to report.

use super::ProviderError;

/// A failed request as a `ProviderError`: `Offline` when the tool's server
/// name did not resolve or no connection opened, else `Io` with `what` and
/// the error, as before.
pub(super) fn request_error(tool: &str, err: &ureq::Error, what: &str) -> ProviderError {
    offline(tool, err).unwrap_or_else(|| ProviderError::Io(format!("{what}: {err}")))
}

fn offline(tool: &str, err: &ureq::Error) -> Option<ProviderError> {
    let ureq::Error::Transport(transport) = err else {
        return None;
    };
    if !matches!(
        transport.kind(),
        ureq::ErrorKind::Dns | ureq::ErrorKind::ConnectionFailed
    ) {
        return None;
    }
    let host = transport
        .url()
        .and_then(|url| url.host_str())
        .unwrap_or("its server");
    Some(ProviderError::Offline(format!(
        "No connection to {tool}: {host} could not be reached."
    )))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn failed(url: &str) -> ureq::Error {
        ureq::get(url)
            .timeout(std::time::Duration::from_secs(5))
            .call()
            .expect_err("this request cannot succeed")
    }

    #[test]
    fn a_name_that_does_not_resolve_is_offline() {
        // .invalid never resolves (RFC 2606), with or without a network.
        let err = offline("Cursor", &failed("https://tokai-test.invalid/usage")).expect("offline");
        assert!(matches!(err, ProviderError::Offline(_)));
        assert_eq!(
            err.to_string(),
            "No connection to Cursor: tokai-test.invalid could not be reached."
        );
    }

    #[test]
    fn a_refused_connection_is_offline() {
        let err = offline("Codex", &failed("http://127.0.0.1:9/usage")).expect("offline");
        assert!(matches!(err, ProviderError::Offline(_)));
    }

    #[test]
    fn an_http_error_is_not_offline() {
        let answered =
            ureq::Error::Status(500, ureq::Response::new(500, "Server Error", "").unwrap());
        assert!(offline("Cursor", &answered).is_none());
    }
}
