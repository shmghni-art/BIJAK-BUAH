import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled gracefully by friendly fallback UI
  }

  private handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F5] p-6 text-stone-800">
          <div className="w-full max-w-md rounded-[2rem] surface-cream-panel p-7 text-center">
            <h1 className="font-display text-2xl font-bold text-emerald-900">
              50 Jenis Buah · MindaNova
            </h1>
            <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
              Maaf, berlaku gangguan sementara pada paparan permainan. Tekan
              butang di bawah untuk menyegarkan semula permainan.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 btn-3d-emerald inline-flex items-center justify-center min-h-[50px] px-7 py-2.5 rounded-2xl text-white font-display text-lg font-bold cursor-pointer"
            >
              Muat Semula Permainan
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
