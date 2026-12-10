export default function AuthIntegrationNotice() {
  return (
    <p
      className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
      role="status"
    >
      Authentication API operations have been removed. Connect your own
      authentication provider to enable these actions.
    </p>
  );
}
