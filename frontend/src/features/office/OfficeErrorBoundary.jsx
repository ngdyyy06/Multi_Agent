import { Component } from "react";
import { officeSimulation, useOfficeStore } from '../../stores/officeStore';

export default class OfficeErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error("Office WebGL:", error);
    officeSimulation.setRunning(false);
    useOfficeStore.getState().setRenderError('Không thể dựng văn phòng 3D trên trình duyệt hiện tại.');
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}
