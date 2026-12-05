import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="page" role="alert">
      <h1>Expend mengalami gangguan</h1>
      <p>Coba muat ulang. Jangan hapus data situs karena transaksi tersimpan di perangkat ini.</p>
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Muat ulang</button>
    </main>
  }
}
