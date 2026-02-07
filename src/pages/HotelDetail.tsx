import { useState, useEffect, useCallback, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import RateAdjustmentForm from "../components/RateAdjustmentForm";
import ConfirmModal from "../components/ConfirmModal";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import Heading from "../components/Heading";
import Text from "../components/Text";
import type { Hotel, RoomType, RoomTypeCreate } from "../types";
import locationPinIcon from "../assets/icons/location-pin.svg";
import plusIcon from "../assets/icons/plus.svg";
import closeIcon from "../assets/icons/close.svg";
import arrowLeftIcon from "../assets/icons/arrow-left.svg";
import "../styles.css";

const HotelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(
    null,
  );
  const [deleteRoomId, setDeleteRoomId] = useState<number | null>(null);
  const [roomFormData, setRoomFormData] = useState<
    Omit<RoomTypeCreate, "hotel_id">
  >({
    name: "",
    description: "",
    base_rate: 0,
    capacity: 2,
  });
  const [roomFieldErrors, setRoomFieldErrors] = useState<
    Record<string, string>
  >({});

  const fetchData = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      const [hotelData, roomTypesData] = await Promise.all([
        api.getHotel(parseInt(id)),
        api.getRoomTypes(parseInt(id)),
      ]);
      setHotel(hotelData);
      setRoomTypes(roomTypesData);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const validateRoomForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!roomFormData.name || roomFormData.name.trim().length === 0) {
      errors.name = "Room type name is required";
    } else if (roomFormData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    if (
      !roomFormData.base_rate ||
      isNaN(roomFormData.base_rate) ||
      roomFormData.base_rate <= 0
    ) {
      errors.base_rate = "Base rate is required and must be greater than $0";
    } else if (roomFormData.base_rate > 100000) {
      errors.base_rate = "Base rate cannot exceed $100,000";
    }

    if (
      !roomFormData.capacity ||
      isNaN(roomFormData.capacity) ||
      roomFormData.capacity < 1
    ) {
      errors.capacity = "Capacity is required and must be at least 1";
    } else if (roomFormData.capacity > 50) {
      errors.capacity = "Capacity cannot exceed 50 guests";
    }

    setRoomFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRoomSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id) return;
    if (!validateRoomForm()) return;

    try {
      await api.createRoomType({
        ...roomFormData,
        hotel_id: parseInt(id),
      });
      setRoomFormData({ name: "", description: "", base_rate: 0, capacity: 2 });
      setRoomFieldErrors({});
      setShowRoomForm(false);
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  const handleDeleteRoomType = async (roomTypeId: number) => {
    try {
      await api.deleteRoomType(roomTypeId);
      setDeleteRoomId(null);
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setDeleteRoomId(null);
    }
  };

  const handleAdjustmentAdded = () => {
    setSelectedRoomType(null);
    fetchData();
  };

  if (loading) return <div className="loading">Loading hotel details...</div>;
  if (!hotel) return <div className="error-message">Hotel not found</div>;

  return (
    <div className="hotel-detail-page">
      {/* Hero / Hotel Header */}
      <div className="hotel-hero">
        <div className="hotel-hero-inner">
          <Link to="/">
            <Text style={{ color: "black" }}>
              <img
                src={arrowLeftIcon}
                alt=""
                width={16}
                height={16}
                style={{ verticalAlign: "middle", marginRight: "4px" }}
              />
              Back to Hotels
            </Text>
          </Link>

          <div className="hotel-hero-content">
            <div className="hotel-hero-info">
              <div className="hotel-hero-title-row">
                <Heading level={1}>{hotel.name}</Heading>
                <span className={`status ${hotel.status}`}>{hotel.status}</span>
              </div>
              {(hotel.address || hotel.city || hotel.country) && (
                <Text className="hotel-hero-location">
                  <img
                    src={locationPinIcon}
                    alt="Location"
                    width={16}
                    height={16}
                    style={{ verticalAlign: "middle", marginRight: "4px" }}
                  />
                  {[hotel.address, hotel.city, hotel.country]
                    .filter(Boolean)
                    .join(", ")}
                </Text>
              )}
              {hotel.description && (
                <Text className="hotel-hero-desc">{hotel.description}</Text>
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="container">
          <div className="error-message">{error}</div>
        </div>
      )}

      {/* Room Types Section */}
      <div className="container">
        <div className="rooms-section">
          <div className="rooms-section-header">
            <div>
              <Heading level={2}>Select a Room</Heading>
              <Text className="rooms-section-subtitle">
                {roomTypes.length} room{" "}
                {roomTypes.length === 1 ? "type" : "types"} available
              </Text>
            </div>
            <Button onClick={() => setShowRoomForm(!showRoomForm)}>
              {showRoomForm ? (
                <>
                  <img
                    src={closeIcon}
                    alt=""
                    width="24"
                    height="24"
                    style={{ verticalAlign: "middle" }}
                  />{" "}
                  Cancel
                </>
              ) : (
                <>
                  <img
                    src={plusIcon}
                    alt=""
                    width="24"
                    height="24"
                    style={{ verticalAlign: "middle" }}
                  />{" "}
                  Add Room Type
                </>
              )}
            </Button>
          </div>

          {showRoomForm && (
            <div className="room-form-card">
              <Heading level={3}>Add New Room Type</Heading>
              <form onSubmit={handleRoomSubmit} noValidate>
                <FormInput
                  label="Name"
                  required
                  type="text"
                  value={roomFormData.name}
                  onChange={(e) => {
                    setRoomFormData({ ...roomFormData, name: e.target.value });
                    setRoomFieldErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  error={roomFieldErrors.name}
                />

                <FormInput
                  as="textarea"
                  label="Description"
                  value={roomFormData.description}
                  onChange={(e) =>
                    setRoomFormData({
                      ...roomFormData,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                />

                <div className="form-row">
                  <FormInput
                    label="Base Rate ($)"
                    required
                    type="number"
                    step="0.01"
                    value={roomFormData.base_rate || ""}
                    onChange={(e) => {
                      setRoomFormData({
                        ...roomFormData,
                        base_rate: parseFloat(e.target.value),
                      });
                      setRoomFieldErrors((prev) => ({
                        ...prev,
                        base_rate: "",
                      }));
                    }}
                    error={roomFieldErrors.base_rate}
                  />

                  <FormInput
                    label="Capacity"
                    required
                    type="number"
                    min="1"
                    value={roomFormData.capacity}
                    onChange={(e) => {
                      setRoomFormData({
                        ...roomFormData,
                        capacity: parseInt(e.target.value),
                      });
                      setRoomFieldErrors((prev) => ({ ...prev, capacity: "" }));
                    }}
                    error={roomFieldErrors.capacity}
                  />
                </div>

                <Button type="submit">Create Room Type</Button>
              </form>
            </div>
          )}

          {/* Room Type Cards — Hyatt-style horizontal layout */}
          <div className="room-list">
            {roomTypes.map((roomType) => (
              <div key={roomType.id} className="room-card">
                <div className="room-card-body">
                  <div className="room-card-info">
                    <Heading level={3} className="room-card-name">
                      {roomType.name}
                    </Heading>
                    {roomType.description && (
                      <Text className="room-card-desc">
                        {roomType.description}
                      </Text>
                    )}
                    <div className="room-card-features">
                      <span className="room-feature">
                        <span>
                          {roomType.capacity}{" "}
                          {roomType.capacity === 1 ? "Guest" : "Guests"}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="room-card-pricing">
                    {roomType.current_adjustment !== 0 &&
                      roomType.current_adjustment !== null && (
                        <div className="room-price-adjustment">
                          <span
                            className={
                              roomType.current_adjustment > 0
                                ? "positive"
                                : "negative"
                            }
                          >
                            {roomType.current_adjustment > 0 ? "+" : ""}$
                            {roomType.current_adjustment.toFixed(2)}
                          </span>
                        </div>
                      )}
                    <div className="room-price-effective">
                      <span className="room-price-currency">$</span>
                      <span className="room-price-amount">
                        {Math.floor(
                          roomType.effective_rate || roomType.base_rate,
                        )}
                      </span>
                      <span className="room-price-cents">
                        .
                        {((roomType.effective_rate || roomType.base_rate) % 1)
                          .toFixed(2)
                          .slice(2)}
                      </span>
                    </div>
                    <div className="room-price-base">
                      Base: ${roomType.base_rate.toFixed(2)} / night
                    </div>
                  </div>
                </div>

                <div className="room-card-actions">
                  <Button
                    variant="secondary"
                    onClick={() => setSelectedRoomType(roomType)}
                  >
                    Adjust Rate
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setDeleteRoomId(roomType.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {roomTypes.length === 0 && !loading && (
            <div className="empty-state">
              <Text>
                No room types yet. Click <strong>"+ Add Room Type"</strong> to
                get started.
              </Text>
            </div>
          )}
        </div>
      </div>

      {selectedRoomType && (
        <RateAdjustmentForm
          roomType={selectedRoomType}
          onClose={() => setSelectedRoomType(null)}
          onSuccess={handleAdjustmentAdded}
        />
      )}

      {deleteRoomId !== null && (
        <ConfirmModal
          title="Delete Room Type"
          message="Are you sure you want to delete this room type? All associated rate adjustments will also be removed."
          confirmLabel="Delete Room Type"
          onConfirm={() => handleDeleteRoomType(deleteRoomId)}
          onCancel={() => setDeleteRoomId(null)}
        />
      )}
    </div>
  );
};

export default HotelDetail;
