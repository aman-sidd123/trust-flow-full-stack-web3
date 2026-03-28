import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders module 3 shell", () => {
  render(<App />);
  expect(screen.getByText(/module 3: client dashboard/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /client dashboard/i })).toBeInTheDocument();
});
