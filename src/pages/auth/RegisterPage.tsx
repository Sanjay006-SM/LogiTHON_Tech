import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ShipmentTransportMode, StakeholderRole } from '../../types';
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from '../../utils/formatters';

const ROLE_OPTIONS: StakeholderRole[] = [
  'exporter',
  'freight_forwarder',
  'transporter',
];

const PUBLIC_ROLE_DESCRIPTIONS: Record<'exporter' | 'freight_forwarder' | 'transporter', string> = {
  exporter:
    'Initiates export shipments, manages cargo information, uploads commercial documents and coordinates logistics.',
  freight_forwarder:
    'Coordinates shipment planning, freight quotations, customs, transportation and logistics partners.',
  transporter:
    'Manages cargo pickup, vehicle allocation, transportation and delivery confirmation.',
};

const CARGO_CATEGORY_OPTIONS = [
  'Agricultural & Food Products',
  'Perishable Cargo',
  'Temperature-Controlled Cargo',
  'Dangerous Goods',
  'Fragile Cargo',
  'General Cargo',
  'Industrial Machinery & Components',
  'Pharmaceuticals & Medical Supplies',
  'Textiles & Apparel',
  'Electronics & Energy Systems',
  'Chemicals & Specialty Materials',
];

const ROLE_DASHBOARD: Record<StakeholderRole, string> = {
  exporter: '/dashboard/exporter',
  freight_forwarder: '/dashboard/forwarder',
  transporter: '/dashboard/transporter',
  customs: '/dashboard/customs',
  shipping_liner: '/dashboard/liner',
  warehouse: '/dashboard/warehouse',
  airline: '/dashboard/airline',
  ground_handler: '/dashboard/ground-handler',
  destination_agent: '/dashboard/destination',
  importer: '/dashboard/destination',
  admin: '/admin/verification',
};

function splitCsv(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const RegisterPage: React.FC = () => {
  const { register } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState<StakeholderRole>('exporter');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [supportedModes, setSupportedModes] = useState<ShipmentTransportMode[]>([
    'SEA_FREIGHT',
    'AIR_FREIGHT',
  ]);

  // Transporter-specific registration fields
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [roadTransport, setRoadTransport] = useState(true);
  const [railTransport, setRailTransport] = useState(false);
  const [supportedCargoTypes, setSupportedCargoTypes] = useState<string[]>([
    'General Cargo',
  ]);
  const [serviceLocationsText, setServiceLocationsText] = useState('');
  const [tradeLanesText, setTradeLanesText] = useState('');
  const [servicesOfferedText, setServicesOfferedText] = useState(
    'Road Freight, First-Mile Pickup, Port Drayage'
  );
  const [vehicleTypes, setVehicleTypes] = useState(
    'LCV / Pickup Van, 20ft Container Trailer'
  );
  const [fleetSize, setFleetSize] = useState('');
  const [maxCapacityKg, setMaxCapacityKg] = useState('12000');
  const [containerHandling, setContainerHandling] = useState(false);
  const [specialHandlingText, setSpecialHandlingText] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [availabilityNote, setAvailabilityNote] = useState('');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !email.trim() || password.length < 6) {
      setError('Complete all required fields (password must be at least 6 characters).');
      return;
    }

    if (role === 'transporter') {
      if (!phone.trim() || !businessAddress.trim() || !location.trim()) {
        setError('Transporters must provide phone number, city & country, and business address.');
        return;
      }
      if (!roadTransport && !railTransport) {
        setError('Select at least one transport capability (Road or Rail transport).');
        return;
      }
      if (supportedCargoTypes.length === 0) {
        setError('Select at least one supported cargo category.');
        return;
      }
      const parsedLocations = splitCsv(serviceLocationsText);
      const parsedLanes = splitCsv(tradeLanesText);
      const parsedServices = splitCsv(servicesOfferedText);
      const parsedVehicles = splitCsv(vehicleTypes);
      if (parsedLocations.length === 0) {
        setError('Enter at least one service city or location.');
        return;
      }
      if (parsedLanes.length === 0) {
        setError('Enter at least one supported trade lane (e.g. Chennai -> Bengaluru).');
        return;
      }
      if (parsedServices.length === 0) {
        setError('Enter at least one logistics service offered.');
        return;
      }
      if (parsedVehicles.length === 0) {
        setError('Enter at least one available vehicle type.');
        return;
      }
      const parsedCap = Number(maxCapacityKg);
      if (!Number.isFinite(parsedCap) || parsedCap <= 0) {
        setError('Maximum cargo weight capacity must be a positive number (kg).');
        return;
      }
      if (fleetSize.trim()) {
        const parsedFleet = Number(fleetSize);
        if (!Number.isInteger(parsedFleet) || parsedFleet < 1) {
          setError('Fleet size must be a whole number of 1 or more.');
          return;
        }
      }
    }

    setError('');
    setSubmitting(true);
    try {
      const parsedLocations = splitCsv(serviceLocationsText);
      const parsedLanes = splitCsv(tradeLanesText);
      const parsedServices = splitCsv(servicesOfferedText);
      const parsedVehicles = splitCsv(vehicleTypes);
      const parsedSpecialHandling = splitCsv(specialHandlingText);
      const parsedFleet = fleetSize.trim() ? Number(fleetSize) : undefined;
      const parsedCap = Number(maxCapacityKg);

      const assignedRole = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        company: company.trim(),
        title: title.trim(),
        phone: phone.trim(),
        location: location.trim(),
        role,
        supported_modes: role === 'freight_forwarder' ? supportedModes : undefined,
        ...(role === 'transporter'
          ? {
              registration_number: registrationNumber.trim(),
              business_address: businessAddress.trim(),
              road_transport: roadTransport,
              rail_transport: railTransport,
              supported_cargo_types: supportedCargoTypes,
              service_locations: parsedLocations,
              operating_regions: parsedLocations,
              trade_lanes: parsedLanes,
              services_offered: parsedServices,
              available_vehicle_types: parsedVehicles,
              fleet_size: parsedFleet,
              max_vehicle_capacity_kg: parsedCap,
              container_handling_capability: containerHandling,
              special_handling_capabilities: parsedSpecialHandling,
              is_available: isAvailable,
              availability_note: availabilityNote.trim(),
            }
          : {}),
      });
      navigate(ROLE_DASHBOARD[assignedRole]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] px-4 py-10 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between border-b border-[#DDD8D0] pb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center bg-[#1A1A1A] text-xs font-semibold tracking-wider text-[#FAF8F5]">
              LC
            </div>
            <div>
              <span className="font-serif text-lg font-semibold block leading-none">
                LogiConnect
              </span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#77736D]">
                Organization Onboarding
              </span>
            </div>
          </div>

          <Link
            to="/login"
            className="text-xs font-medium text-[#1A1A1A] underline underline-offset-4 hover:text-[#D94E28]"
          >
            Already registered? Sign In
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Role Selection */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#77736D]">
                Step 1 · Stakeholder Identity
              </p>
              <h1 className="mt-1.5 font-serif text-2xl font-semibold text-[#1A1A1A]">
                Select your operational role
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#77736D]">
                Your workspace navigation, document checklist, and dashboard priorities adapt to your role.
              </p>
            </div>

            <div className="space-y-2.5">
              {ROLE_OPTIONS.map((r) => {
                const selected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`w-full border p-4 text-left transition-colors ${
                      selected
                        ? 'border-[#D94E28] bg-white'
                        : 'border-[#DDD8D0] bg-[#F0EDE7]/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm text-[#1A1A1A]">
                        {ROLE_LABELS[r]}
                      </span>
                      {selected && (
                        <span className="flex h-5 w-5 items-center justify-center bg-[#D94E28] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#77736D]">
                      {PUBLIC_ROLE_DESCRIPTIONS[r as 'exporter' | 'freight_forwarder' | 'transporter'] ??
                        ROLE_DESCRIPTIONS[r]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: User & Company Details */}
          <div className="lg:col-span-7 border border-[#DDD8D0] bg-white p-6 md:p-8 space-y-5">
            <div className="border-b border-[#DDD8D0] pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#77736D]">
                Step 2 · User &amp; Company Details
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#1A1A1A]">
                Create {ROLE_LABELS[role]} Workspace
              </h2>
            </div>

            {error && (
              <div className="border border-[#EBBAB0] bg-[#FDF0ED] px-4 py-3 text-xs text-[#B42318]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  {role === 'transporter' ? 'Contact Person (Full Name) *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rajesh Nair"
                  className="w-full rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Operations Lead"
                  className="w-full rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  Company / Organization *
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Your organization name"
                  className="w-full rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  {role === 'transporter' ? 'City & Country *' : 'City & Country'}
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Chennai, India"
                  className="w-full rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                  {role === 'transporter' ? 'Phone Number *' : 'Phone Number'}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 484 230 1900"
                  className="w-full rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                Password *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] px-3 py-2 text-sm focus:border-[#1A1A1A] focus:bg-white focus:outline-none"
              />
            </div>

            {role === 'freight_forwarder' && (
              <div className="rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] p-3.5 space-y-2">
                <p className="text-xs font-semibold text-[#1A1A1A]">
                  Supported Freight Modes *
                </p>
                <div className="flex flex-wrap gap-4 text-xs">
                  {(
                    [
                      ['SEA_FREIGHT', 'Sea Freight (Ports & Containers)'],
                      ['AIR_FREIGHT', 'Air Cargo (Airports & Flights)'],
                    ] as const
                  ).map(([modeKey, label]) => {
                    const checked = supportedModes.includes(modeKey);
                    return (
                      <label key={modeKey} className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSupportedModes((prev) => Array.from(new Set([...prev, modeKey])));
                            } else if (supportedModes.length > 1) {
                              setSupportedModes((prev) => prev.filter((m) => m !== modeKey));
                            }
                          }}
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {role === 'transporter' && (
              <div className="space-y-5 rounded-sm border border-[#DDD8D0] bg-[#FAF8F5] p-4">
                {/* Business Details */}
                <div className="space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
                    Transporter Business Details
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Business Address *
                      </label>
                      <input
                        type="text"
                        value={businessAddress}
                        onChange={(e) => setBusinessAddress(e.target.value)}
                        placeholder="Plot 14, Industrial Estate, Chennai"
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Business Registration No. (Optional)
                      </label>
                      <input
                        type="text"
                        value={registrationNumber}
                        onChange={(e) => setRegistrationNumber(e.target.value)}
                        placeholder="e.g. GSTIN / Udyam / CIN"
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Transport Capabilities */}
                <div className="space-y-3 border-t border-[#DDD8D0] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
                    Transport Capabilities &amp; Service Coverage
                  </p>

                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="inline-flex items-center gap-2 font-medium text-[#1A1A1A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={roadTransport}
                        onChange={(e) => setRoadTransport(e.target.checked)}
                        className="accent-[#D94E28]"
                      />
                      Road Transport
                    </label>
                    <label className="inline-flex items-center gap-2 font-medium text-[#1A1A1A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={railTransport}
                        onChange={(e) => setRailTransport(e.target.checked)}
                        className="accent-[#D94E28]"
                      />
                      Rail Transport (Optional)
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1.5">
                      Supported Cargo Categories *
                    </label>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {CARGO_CATEGORY_OPTIONS.map((cat) => {
                        const checked = supportedCargoTypes.includes(cat);
                        return (
                          <label
                            key={cat}
                            className={`flex cursor-pointer items-center gap-2 rounded-sm border px-2.5 py-1.5 text-xs ${
                              checked
                                ? 'border-[#D94E28] bg-white font-medium text-[#1A1A1A]'
                                : 'border-[#DDD8D0] bg-white/60 text-[#57534E]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setSupportedCargoTypes((prev) =>
                                  e.target.checked
                                    ? [...prev, cat]
                                    : prev.filter((c) => c !== cat)
                                )
                              }
                              className="accent-[#D94E28]"
                            />
                            <span className="truncate">{cat}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Service Cities &amp; Locations (comma-separated) *
                      </label>
                      <input
                        type="text"
                        value={serviceLocationsText}
                        onChange={(e) => setServiceLocationsText(e.target.value)}
                        placeholder="Chennai, Bengaluru, Hosur, Sriperumbudur"
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Supported Trade Lanes (comma-separated) *
                      </label>
                      <input
                        type="text"
                        value={tradeLanesText}
                        onChange={(e) => setTradeLanesText(e.target.value)}
                        placeholder="Chennai -> Bengaluru, Chennai -> Hosur"
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                      Logistics Services Offered (comma-separated) *
                    </label>
                    <input
                      type="text"
                      value={servicesOfferedText}
                      onChange={(e) => setServicesOfferedText(e.target.value)}
                      placeholder="Road Freight, Port Drayage, First-Mile Pickup, Last-Mile Delivery"
                      className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {/* Fleet Information */}
                <div className="space-y-3 border-t border-[#DDD8D0] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
                    Fleet Information
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Vehicle Types (comma-separated) *
                      </label>
                      <input
                        type="text"
                        value={vehicleTypes}
                        onChange={(e) => setVehicleTypes(e.target.value)}
                        placeholder="LCV, 20ft Container Trailer, 40ft Flatbed"
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Fleet Size (Optional)
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={fleetSize}
                        onChange={(e) => setFleetSize(e.target.value)}
                        placeholder="e.g. 5"
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Max Cargo Weight Capacity (kg) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={maxCapacityKg}
                        onChange={(e) => setMaxCapacityKg(e.target.value)}
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1A1A1A] mb-1">
                        Special Handling (Optional, comma-separated)
                      </label>
                      <input
                        type="text"
                        value={specialHandlingText}
                        onChange={(e) => setSpecialHandlingText(e.target.value)}
                        placeholder="Reefer, Fragile, Hazmat"
                        className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1A1A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={containerHandling}
                      onChange={(e) => setContainerHandling(e.target.checked)}
                      className="accent-[#D94E28]"
                    />
                    Container Handling Capability (20ft / 40ft / ISO Containers)
                  </label>
                </div>

                {/* Availability */}
                <div className="space-y-2 border-t border-[#DDD8D0] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
                    Availability
                  </p>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1A1A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAvailable}
                      onChange={(e) => setIsAvailable(e.target.checked)}
                      className="accent-[#D94E28]"
                    />
                    Accepting New Shipments
                  </label>
                  <input
                    type="text"
                    value={availabilityNote}
                    onChange={(e) => setAvailabilityNote(e.target.value)}
                    placeholder="Optional availability notes (e.g. Same-day pickup available in Chennai)"
                    className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-between gap-4 border-t border-[#DDD8D0]">
              <span className="text-xs text-[#77736D]">
                Selected role: <strong className="text-[#1A1A1A]">{ROLE_LABELS[role]}</strong>
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-sm bg-[#D94E28] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#BD411F] disabled:opacity-60 active:scale-[0.99] transition-all"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
