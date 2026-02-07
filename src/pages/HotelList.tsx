import { useState, useEffect, type FormEvent } from "react";
import api from "../services/api";
import ConfirmModal from "../components/ConfirmModal";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import Heading from "../components/Heading";
import Text from "../components/Text";
import type { Hotel, HotelCreate } from "../types";
import locationPinIcon from "../assets/icons/location-pin.svg";
import plusIcon from "../assets/icons/plus.svg";
import closeIcon from "../assets/icons/close.svg";
import arrowRightIcon from "../assets/icons/arrow-right.svg";
import "../styles.css";

const HotelList = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<HotelCreate>({
    name: "",
    address: "",
    city: "",
    country: "",
    description: "",
  });

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const data = await api.getHotels();
      setHotels(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Hotel name is required";
    } else if (formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    } else if (formData.name.trim().length > 100) {
      errors.name = "Name must be less than 100 characters";
    }

    if (formData.address && formData.address.trim().length > 200) {
      errors.address = "Address must be less than 200 characters";
    } else if (!formData.address || !formData.address.trim()) {
      errors.address = "Address is required";
    }

    if (formData.city && formData.city.trim().length > 100) {
      errors.city = "City must be less than 100 characters";
    } else if (!formData.city || !formData.city.trim()) {
      errors.city = "City is required";
    }

    if (formData.country && formData.country.trim().length > 100) {
      errors.country = "Country must be less than 100 characters";
    }

    if (formData.description && formData.description.trim().length > 500) {
      errors.description = "Description must be less than 500 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      await api.createHotel(formData);
      setFormData({
        name: "",
        address: "",
        city: "",
        country: "",
        description: "",
      });
      setShowForm(false);
      setFormErrors({});
      fetchHotels();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteHotel(id);
      setDeleteId(null);
      fetchHotels();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setDeleteId(null);
    }
  };

  if (loading) return <div className="loading">Loading hotels...</div>;

  return (
    <div className="container">
      <div className="header">
        <Heading level={1}>Your Hotels</Heading>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? (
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
              Add Hotel
            </>
          )}
        </Button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="card">
          <Heading level={2}>Add New Hotel</Heading>
          <form onSubmit={handleSubmit} noValidate>
            <FormInput
              label="Name"
              required
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              onErrorClear={() => setFormErrors({ ...formErrors, name: "" })}
              error={formErrors.name}
              placeholder="e.g., Grand Plaza Hotel"
            />

            <FormInput
              label="Address"
              required
              type="text"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              onErrorClear={() => setFormErrors({ ...formErrors, address: "" })}
              error={formErrors.address}
              placeholder="e.g., 123 Main Street"
            />

            <div className="form-row">
              <FormInput
                label="City"
                required
                type="text"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                onErrorClear={() => setFormErrors({ ...formErrors, city: "" })}
                error={formErrors.city}
                placeholder="e.g., New York"
              />

              <FormInput
                label="Country"
                type="text"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
                onErrorClear={() =>
                  setFormErrors({ ...formErrors, country: "" })
                }
                error={formErrors.country}
                placeholder="e.g., USA"
              />
            </div>

            <FormInput
              as="textarea"
              label="Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              onErrorClear={() =>
                setFormErrors({ ...formErrors, description: "" })
              }
              error={formErrors.description}
              rows={3}
              placeholder="Brief description of the hotel"
              maxLength={500}
              charCountWarnAt={450}
            />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button type="submit">Create Hotel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid">
        {hotels.map((hotel) => (
          <div key={hotel.id} className="card">
            <div className="card-header">
              <Heading level={3}>{hotel.name}</Heading>
              <span className={`status ${hotel.status}`}>{hotel.status}</span>
            </div>

            {hotel.address && (
              <Text className="text-muted">
                <img
                  src={locationPinIcon}
                  alt="Location"
                  width="14"
                  height="14"
                  style={{ verticalAlign: "middle", marginRight: "4px" }}
                />
                {hotel.address}
              </Text>
            )}
            {(hotel.city || hotel.country) && (
              <Text className="text-muted">
                {[hotel.city, hotel.country].filter(Boolean).join(", ")}
              </Text>
            )}
            {hotel.description && (
              <Text
                style={{
                  marginTop: "0.5rem",
                  fontSize: "0.9rem",
                  color: "#4b5563",
                }}
              >
                {hotel.description}
              </Text>
            )}

            <div className="card-actions">
              <Button variant="secondary" to={`/hotels/${hotel.id}`}>
                View Details{" "}
                <img
                  src={arrowRightIcon}
                  alt=""
                  width="16"
                  height="16"
                  style={{ verticalAlign: "middle" }}
                />
              </Button>
              <Button variant="danger" onClick={() => setDeleteId(hotel.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      {hotels.length === 0 && !loading && (
        <div className="empty-state">
          <Text>
            No hotels yet. Click <strong>"+ Add Hotel"</strong> to create your
            first property.
          </Text>
        </div>
      )}

      {deleteId !== null && (
        <ConfirmModal
          title="Delete Hotel"
          message="Are you sure you want to delete this hotel? This action cannot be undone."
          confirmLabel="Delete Hotel"
          onConfirm={() => handleDelete(deleteId)}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default HotelList;
