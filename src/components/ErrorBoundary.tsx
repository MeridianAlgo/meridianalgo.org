import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="page py-14">
          <h1>This page hit an error and stopped</h1>
          <p className="mt-4 max-w-text">
            Reloading usually fixes it. If it keeps happening, email{' '}
            <a href="mailto:meridianalgo@gmail.com" className="link">meridianalgo@gmail.com</a>{' '}
            and tell us what you were doing.
          </p>
          <button type="button" onClick={this.handleReload} className="btn mt-6">
            Reload the page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
