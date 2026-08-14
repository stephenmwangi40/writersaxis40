import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("UI crash:", error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-tint px-4 text-center">
          <h1 className="font-display text-xl font-semibold text-ink">Something went wrong</h1>
          <p className="max-w-md text-sm text-slate">{this.state.error.message || "Unexpected error"}</p>
          <button
            type="button"
            className="rounded-lg bg-blue px-4 py-2 text-sm font-semibold text-white"
            onClick={() => {
              this.setState({ error: null });
              window.location.href = this.props.fallbackPath || "/";
            }}
          >
            Go back
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
