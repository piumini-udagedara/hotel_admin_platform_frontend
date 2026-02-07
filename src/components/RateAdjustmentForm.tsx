import { useState, useEffect, useCallback, type FormEvent } from "react";
import api from "../services/api";
import FormInput from "./FormInput";
import Button from "./Button";
import Heading from "./Heading";
import Text from "./Text";
import type { RoomType, RateAdjustment, RateAdjustmentCreate } from "../types";
import "../styles.css";

interface RateAdjustmentFormProps {
  roomType: RoomType;
  onClose: () => void;
  onSuccess: () => void;
}

const RateAdjustmentForm = ({
  roomType,
  onClose,
  onSuccess,
}: RateAdjustmentFormProps) => {
  const [formData, setFormData] = useState<
    Omit<RateAdjustmentCreate, "room_type_id">
  >({
    adjustment_amount: 0,
    effective_date: new Date().toISOString().split("T")[0],
    reason: "",
  });
  const [adjustments, setAdjustments] = useState<RateAdjustment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const fetchAdjustments = useCallback(async () => {
    try {
      const data = await api.getRateAdjustments(roomType.id);
      setAdjustments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  }, [roomType.id]);

  useEffect(() => {
    fetchAdjustments();
  }, [fetchAdjustments]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (formData.adjustment_amount === 0 || isNaN(formData.adjustment_amount)) {
      errors.adjustment_amount =
        "Adjustment amount is required and cannot be zero";
    } else {
      const newRate = roomType.base_rate + formData.adjustment_amount;
      if (newRate < 0) {
        errors.adjustment_amount = `Adjustment would result in a negative rate ($${newRate.toFixed(2)})`;
      } else if (Math.abs(formData.adjustment_amount) > 10000) {
        errors.adjustment_amount = "Adjustment amount cannot exceed $10,000";
      }
    }

    if (!formData.effective_date) {
      errors.effective_date = "Effective date is required";
    } else {
      const selectedDate = new Date(formData.effective_date);
      if (isNaN(selectedDate.getTime())) {
        errors.effective_date = "Please enter a valid date";
      }
    }

    if (!formData.reason || formData.reason.trim().length === 0) {
      errors.reason = "Reason is required";
    } else if (formData.reason.trim().length < 3) {
      errors.reason = "Reason must be at least 3 characters";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setError("");

    try {
      await api.createRateAdjustment(roomType.id, {
        ...formData,
        room_type_id: roomType.id,
      });
      setFormData({
        adjustment_amount: 0,
        effective_date: new Date().toISOString().split("T")[0],
        reason: "",
      });
      setFieldErrors({});
      await fetchAdjustments();
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const previewRate = formData.adjustment_amount
    ? roomType.base_rate + formData.adjustment_amount
    : roomType.base_rate;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <Heading level={2}>💰 Rate Adjustment — {roomType.name}</Heading>
          <Button variant="close" onClick={onClose}>
            ×
          </Button>
        </div>

        <div className="modal-body">
          <div className="info-box">
            <Text>
              <strong>Base Rate:</strong> ${roomType.base_rate.toFixed(2)}
            </Text>
            {roomType.current_adjustment !== 0 &&
              roomType.current_adjustment !== null && (
                <Text>
                  <strong>Current Adjustment:</strong>{" "}
                  <span
                    className={
                      roomType.current_adjustment > 0 ? "positive" : "negative"
                    }
                  >
                    {roomType.current_adjustment > 0 ? "+" : ""}$
                    {roomType.current_adjustment.toFixed(2)}
                  </span>
                </Text>
              )}
            <Text>
              <strong>Current Effective Rate:</strong> $
              {(roomType.effective_rate || roomType.base_rate).toFixed(2)}
            </Text>
          </div>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <FormInput
              label="Adjustment Amount ($)"
              required
              type="number"
              step="0.01"
              value={formData.adjustment_amount || ""}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  adjustment_amount: parseFloat(e.target.value),
                });
                setFieldErrors((prev) => ({ ...prev, adjustment_amount: "" }));
              }}
              placeholder="e.g., 20.00 or -10.00"
              helperText="Use positive values to increase rate, negative to decrease"
              error={fieldErrors.adjustment_amount}
            />

            <FormInput
              label="Effective Date"
              required
              type="date"
              value={formData.effective_date}
              onChange={(e) => {
                setFormData({ ...formData, effective_date: e.target.value });
                setFieldErrors((prev) => ({ ...prev, effective_date: "" }));
              }}
              error={fieldErrors.effective_date}
            />

            <FormInput
              as="textarea"
              label="Reason"
              required
              value={formData.reason}
              onChange={(e) => {
                setFormData({ ...formData, reason: e.target.value });
                setFieldErrors((prev) => ({ ...prev, reason: "" }));
              }}
              rows={3}
              placeholder="e.g., Peak season pricing, Special event, Promotional discount"
              error={fieldErrors.reason}
            />

            {formData.adjustment_amount !== 0 && (
              <div className="preview-box">
                <strong>New Effective Rate Preview:</strong> $
                {previewRate.toFixed(2)}
              </div>
            )}

            <Button type="submit" loading={loading} loadingText="Saving...">
              Save Adjustment
            </Button>
          </form>

          {adjustments.length > 0 && (
            <div className="adjustments-history">
              <Heading level={3}>Adjustment History</Heading>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Effective Date</th>
                      <th>Adjustment</th>
                      <th>Reason</th>
                      <th>Created At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adjustments.map((adj) => (
                      <tr key={adj.id}>
                        <td>
                          {new Date(adj.effective_date).toLocaleDateString()}
                        </td>
                        <td
                          className={
                            adj.adjustment_amount > 0 ? "positive" : "negative"
                          }
                        >
                          {adj.adjustment_amount > 0 ? "+" : ""}$
                          {adj.adjustment_amount.toFixed(2)}
                        </td>
                        <td>{adj.reason || "-"}</td>
                        <td>{new Date(adj.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RateAdjustmentForm;
