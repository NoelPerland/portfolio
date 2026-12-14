import Monitor from "./monitor";
import "./monitor.css";

export const metadata = {
  title: "Nordlink — Telecom network simulator | Noel Perland",
  description: "Explore a simulated Swedish fiber network, investigate packet loss and replay recovery.",
};

export default function Page() {
  return <Monitor />;
}
