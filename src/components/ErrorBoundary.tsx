import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed.error === 'string') {
          friendly = `Database access notice (${parsed.operationType || 'operation'}): ${parsed.error}`;
        }
      } catch {
        // plain text error
      }

      return (
        <div className="min-h-screen bg-[#FAF9F7] text-[#161816] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5E3DD] rounded-xl p-8 space-y-4">
            <p className="text-xs font-medium text-[#1B4D3E]">Emily Restaurant</p>
            <h1 className="text-2xl font-semibold tracking-tight">Something interrupted this view</h1>
            <p className="text-sm text-[#575B56] leading-relaxed break-words">{friendly}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors"
            >
              Return to Emily Restaurant
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
