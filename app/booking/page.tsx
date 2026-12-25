"use client";
import GoBackHomeButton from "@/components/buttons/GoBackHomeButton";
import Heading from "@/components/Heading";
import Headline from "@/components/Headline";
import Section from "@/components/Section";
import SubTitle from "@/components/SubTitle";
import Title from "@/components/Title";
import {
  getEarliestBookingDateYmd,
  isBookableDateYmd,
  localDateToYmd,
  ymdToLocalDate,
} from "@/lib/booking-date";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type BookedResp = { bookedTimeSlots: string[] };

const WEEKDAY_SLOTS = [
  "9:30 a.m. ET",
  "10:00 a.m. ET",
  "10:30 a.m. ET",
  "11:00 a.m. ET",
  "11:30 a.m. ET",
  "12:00 p.m ET",
  "12:30 p.m. ET",
  "1:00 p.m. ET",
  "1:30 p.m. ET",
  "2:00 p.m. ET",
  "2:30 p.m. ET",
  "3:00 p.m. ET",
  "3:30 p.m. ET",
];

const WEEKEND_SLOTS = [
  "9:30 a.m. ET",
  "10:00 a.m. ET",
  "10:30 a.m. ET",
  "11:00 a.m. ET",
  "11:30 a.m. ET",
  "12:00 p.m. ET",
  "12:30 p.m. ET",
];

export default function Booking() {
  const [date, setDate] = useState<Date | null>(null);
  const [minimumDateYmd, setMinimumDateYmd] = useState(() =>
    getEarliestBookingDateYmd()
  );
  const [booked, setBooked] = useState<string[]>([]);
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const minimumDate = useMemo(
    () => ymdToLocalDate(minimumDateYmd),
    [minimumDateYmd]
  );
  const isSaturday = date ? date.getDay() === 6 : false;

  useEffect(() => {
    const refreshMinimumDate = () => {
      const nextMinimum = getEarliestBookingDateYmd();
      setMinimumDateYmd(nextMinimum);
      setDate((current) =>
        current && isBookableDateYmd(localDateToYmd(current)) ? current : null
      );
    };

    const interval = window.setInterval(refreshMinimumDate, 30_000);
    window.addEventListener("focus", refreshMinimumDate);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshMinimumDate);
    };
  }, []);

  // The slots to show for the selected date
  const visibleSlots = useMemo(
    () => (isSaturday ? WEEKEND_SLOTS : WEEKDAY_SLOTS),
    [isSaturday]
  );

  // Fetch booked slots
  useEffect(() => {
    if (!date) return;
    const dateStr = localDateToYmd(date);

    (async () => {
      try {
        const res = await fetch(
          `/api/bookings?date=${encodeURIComponent(dateStr)}`
        );
        if (!res.ok) throw new Error("Failed to fetch");
        const data: BookedResp = await res.json();
        console.log(data);
        setBooked(data.bookedTimeSlots);
        if (data.bookedTimeSlots.includes(timeSlot)) setTimeSlot("");
      } catch (err) {
        console.error(err);
      }
    })();
  }, [date, timeSlot]);

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setPhone(value);
    const phoneRegex = /^[0-9]{10,15}$/;
    setError(
      phoneRegex.test(value) ? "" : "Please enter a valid phone number."
    );
  }

  // 🟢 Custom submit handler (fetches Stripe session)
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!date || !timeSlot) {
      alert("Please select a date and time before continuing.");
      return;
    }

    const dateYmd = localDateToYmd(date);
    if (!isBookableDateYmd(dateYmd)) {
      setDate(null);
      setTimeSlot("");
      alert("Please select an available date.");
      return;
    }

    setIsSubmitting(true);
    const form = new FormData(e.currentTarget);
    form.append("date", dateYmd);
    form.append("timeSlot", timeSlot);

    try {
      const res = await fetch("/api/checkout", { method: "POST", body: form });
      const j = await res.json();
      if (!res.ok || !j?.url) {
        alert(j?.error || "Unable to start checkout.");
        return;
      }
      window.location.href = j.url; // open Stripe Checkout
    } catch (err) {
      console.error(err);
      alert("Error creating Stripe session.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <aside
        role="status"
        aria-label="Consultation availability announcement"
        className="bg-[#1b365d] px-4 py-3 text-center text-sm font-medium leading-6 text-white sm:px-6 sm:text-base"
      >
        No consultations are available from December 23, 2026 through January
        5, 2027.
      </aside>

      <main className="lg:flex md:items-center">
        <Section className="bg-[url(/photos/generic/professional-team-smiling.webp)] bg-cover bg-center w-full h-dvh px-6 md:p-[5.5rem] flex flex-col justify-between">
          <div>
            <GoBackHomeButton className="text-white" />

            <Headline className="text-white max-w-[40rem]">
              <Title className="text-5xl">
                Book a virtual consultation with Joy Villanueva
              </Title>
              <SubTitle className="text-lg">
                Schedule a virtual consultation with our licensed immigration
                consultant to receive personalized guidance on your pathway to
                Canada.
              </SubTitle>
            </Headline>
          </div>

          <div>
            <Heading className="text-2xl text-white">
              Follow us on our social media:
            </Heading>
            <ul className="flex gap-4">
              <li>
                <Link
                  href="https://www.facebook.com/Northsteadimmigration2025"
                  className="underline text-white text-xl"
                  target="_blank"
                >
                  Facebook
                </Link>
              </li>
              <li>
                <Link
                  href="https://www.instagram.com/northsteadimmigration/"
                  className="underline text-white text-xl"
                  target="_blank"
                >
                  Instagram
                </Link>
              </li>
            </ul>
          </div>
        </Section>

        {/* Booking form */}
        <Section className="px-6 md:p-[5.5rem] w-full">
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          {/* Service */}
          <div>
            <label className="block text-sm font-medium">Service</label>
            <input
              type="text"
              name="service"
              value="Consultation"
              className="mt-1 w-full border p-4"
              readOnly
            />
            <p className="text-xs text-gray-500 mt-1">
              You’ll pay securely on the next step (Stripe).
            </p>
          </div>

          {/* Date & time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">
                Preferred date
              </label>
              <DatePicker
                selected={date}
                onChange={(d) =>
                  setDate(
                    d && isBookableDateYmd(localDateToYmd(d)) ? d : null
                  )
                }
                minDate={minimumDate}
                filterDate={(d) =>
                  d.getDay() !== 0 &&
                  isBookableDateYmd(localDateToYmd(d))
                }
                dateFormat="yyyy-MM-dd"
                placeholderText="Select a date"
                className="mt-1 border p-3 w-full"
                wrapperClassName="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">
                Preferred time
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
                disabled={!date}
                className="mt-1 border p-3 w-full"
              >
                <option value="" disabled>
                  {date ? "Select a time" : "Pick a date first"}
                </option>
                {visibleSlots.map((visibleSlots) => {
                  console.log(booked);
                  return (
                    <option
                      key={visibleSlots}
                      value={visibleSlots}
                      disabled={booked.includes(visibleSlots)}
                    >
                      {visibleSlots}{" "}
                      {booked.includes(visibleSlots) ? "— (booked)" : ""}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* First & Last name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">First name</label>
              <input
                type="text"
                name="firstName"
                className="mt-1 w-full border p-4"
                placeholder="Firstname"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Last name</label>
              <input
                type="text"
                name="lastName"
                className="mt-1 w-full border p-4"
                placeholder="Lastname"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              className="mt-1 w-full p-4 border"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium">Phone</label>
            <input
              type="tel"
              name="phone"
              placeholder="Phone number"
              pattern="[0-9]*"
              inputMode="numeric"
              value={phone}
              onChange={handlePhoneChange}
              required
              className={`mt-1 w-full border p-4 ${
                error ? "border-red-500" : ""
              }`}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium">
              Notes (optional)
            </label>
            <textarea
              name="notes"
              className="mt-1 w-full p-4 border"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Briefly describe your case or goals..."
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={!date || !timeSlot || isSubmitting}
            className={`w-full md:w-auto btn primary-btn ${
              !date || !timeSlot || isSubmitting
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
          >
            {isSubmitting ? "Processing..." : "Continue to payment"}
          </button>
        </form>
        </Section>
      </main>
    </>
  );
}
