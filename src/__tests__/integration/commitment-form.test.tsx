import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CommitmentForm } from "@/components/commitments/commitment-form";
import { createCommitment, getCommitment } from "@/lib/db/commitments";
import { useDatabase } from "./db/helpers";

useDatabase();

describe("CommitmentForm", () => {
  it("renders the create form with default values", () => {
    render(<CommitmentForm onSuccess={vi.fn()} />);

    expect(screen.getByLabelText("Commitment title")).toBeInTheDocument();
    expect(screen.getByLabelText("Amount (₦)")).toHaveValue(null);
    expect(screen.getByLabelText("Category")).toHaveValue("bill");
    expect(screen.getByLabelText("Due date")).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Save Commitment" }),
    ).toBeInTheDocument();
  });

  it("creates a commitment successfully", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<CommitmentForm onSuccess={onSuccess} />);

    await user.type(
      screen.getByLabelText("Commitment title"),
      "Electricity bill",
    );
    await user.type(screen.getByLabelText("Amount (₦)"), "15000");
    await user.selectOptions(screen.getByLabelText("Category"), "bill");

    fireEvent.change(screen.getByLabelText("Due date"), {
      target: { value: "2026-12-15" },
    });

    await user.click(screen.getByRole("button", { name: "Save Commitment" }));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledOnce();
    });

    const saved = await getCommitment(1);

    expect(saved).toMatchObject({
      title: "Electricity bill",
      amount: 15000,
      category: "bill",
      dueDate: "2026-12-15",
      status: "pending",
    });
  });

  it("shows validation errors for invalid input", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<CommitmentForm onSuccess={onSuccess} />);

    await user.click(screen.getByRole("button", { name: "Save Commitment" }));

    expect(
      await screen.findByText("Commitment title is required."),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Amount must be greater than zero."),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Please provide a valid due date."),
    ).toBeInTheDocument();

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("edits an existing pending commitment", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    const id = await createCommitment({
      title: "Internet subscription",
      amount: 5000,
      category: "bill",
      dueDate: "2026-12-10",
    });

    const commitment = await getCommitment(id);

    if (!commitment) throw new Error("Test commitment was not created.");

    render(<CommitmentForm commitment={commitment} onSuccess={onSuccess} />);

    const titleInput = screen.getByLabelText("Commitment title");
    const amountInput = screen.getByLabelText("Amount (₦)");

    await user.clear(titleInput);
    await user.type(titleInput, "Updated internet subscription");

    await user.clear(amountInput);
    await user.type(amountInput, "8000");

    await user.click(screen.getByRole("button", { name: "Update Commitment" }));

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledOnce();
    });

    const updated = await getCommitment(id);

    expect(updated).toMatchObject({
      title: "Updated internet subscription",
      amount: 8000,
      status: "pending",
    });
    expect(updated?.updatedAt).toBeDefined();
  });

  it("does not submit when the amount is invalid", async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<CommitmentForm onSuccess={onSuccess} />);

    await user.type(
      screen.getByLabelText("Commitment title"),
      "Internet subscription",
    );

    await user.type(screen.getByLabelText("Amount (₦)"), "0");

    fireEvent.change(screen.getByLabelText("Due date"), {
      target: { value: "2026-12-15" },
    });

    await user.click(screen.getByRole("button", { name: "Save Commitment" }));

    expect(
      await screen.findByText("Amount must be greater than zero."),
    ).toBeInTheDocument();

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("clears a field error when the user corrects the field", async () => {
    const user = userEvent.setup();

    render(<CommitmentForm onSuccess={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Save Commitment" }));

    expect(
      await screen.findByText("Commitment title is required."),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText("Commitment title"),
      "Electricity bill",
    );

    expect(
      screen.queryByText("Commitment title is required."),
    ).not.toBeInTheDocument();
  });
});
