"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { watchUser } from "@/lib/firebase";
import { loadProfile } from "@/lib/profile";
import { ADMIN_UID } from "@/lib/posts";
import PhotoPicker from "@/components/PhotoPicker";
import EventActions from "@/components/EventActions";
import EventCountdown from "@/components/EventCountdown";
import { GlassDate, GlassTime } from "@/components/GlassPickers";
import {
  VillageEvent, fetchEvents, createEvent, updateEvent, deleteEvent, eventStatus,
  prettyEventDate, prettyEventTime, eventStatusClass,
} from "@/lib/events";

// Step 2 (boss, 2026-12-27): event posting. Logged-in users announce a
// village programme before it happens (photo, date, time, place...).
// Status by Bangladesh date: Upcoming / Event Day / Event Ended.
// Interested, reminder, past list and auto-delete come in later steps.

const input = "liquid-glass w-full px-4 py-3 outline-none placeholder:text-cream/50 [color-scheme:dark]";
const label = "mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern";
const menuBtn =
  "block min-h-0 w-fit rounded-lg border border-white/60 bg-white/15 px-2.5 py-1 text-sm leading-tight normal-case tracking-normal text-cream shadow-[0_4px_16px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-2xl backdrop-saturate-150 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] hover:bg-white/25";

function errText(e: any) {
  const code = String(e?.code || "");
  if (code.includes("permission-denied"))
    return "Could not save. Event permission is not switched on yet — please tell the admin to publish the new rules.";
  if (e?.message === "blocked") return "You are blocked from posting.";
  if (e?.message === "limit") return "Daily limit is 5 events. Try again later.";
  if (/link/i.test(e?.message || "")) return e.message;
  return "Could not save the event. Please try again.";
}

export default function EventsClient() {
  const [user, setUser] = useState<any>(undefined);
  const [events, setEvents] = useState<VillageEvent[] | null>(null); const [query, setQuery] = useState("");
  const shownEvents = events ? events.filter((e) => { const q = query.trim().toLowerCase(); return !q || `${e.title} ${e.place} ${e.village} ${e.district} ${e.organizer} ${e.description}`.toLowerCase().includes(q); }) : [];
  const orderedEvents = events ? [...shownEvents.filter((e) => eventStatus(e.date, e.endTime, e.endDate) === "Upcoming"), ...shownEvents.filter((e) => eventStatus(e.date, e.endTime, e.endDate) === "Event Day"), ...shownEvents.filter((e) => eventStatus(e.date, e.endTime, e.endDate) === "Event Ended")] : [];
  const [loadErr, setLoadErr] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [needLogin, setNeedLogin] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [menuId, setMenuId] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const requestId = useRef("");

  const [title, setTitle] = useState(""); const [photo, setPhoto] = useState("");
  const [date, setDate] = useState(""); const [endDate, setEndDate] = useState(""); const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState(""); const [place, setPlace] = useState(""); const [upazila, setUpazila] = useState("");
  const [village, setVillage] = useState(""); const [district, setDistrict] = useState(""); const [country, setCountry] = useState("");
  const [organizer, setOrganizer] = useState(""); const [freeEntry, setFreeEntry] = useState(true);
  const [entryText, setEntryText] = useState(""); const [description, setDescription] = useState("");

  useEffect(() => watchUser(setUser), []);
  const load = useCallback(async () => {
    try { setEvents(await fetchEvents()); setLoadErr(""); }
    catch (e: any) {
      setEvents([]);
      setLoadErr(String(e?.code || "").includes("permission-denied")
        ? "Events permission is not switched on yet — please tell the admin to publish the new rules."
        : "Events could not be loaded. Please try again.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const resetForm = () => {
    setTitle(""); setPhoto(""); setDate(""); setEndDate(""); setStartTime(""); setEndTime("");
    setPlace(""); setUpazila(""); setVillage(""); setDistrict(""); setCountry(""); setOrganizer("");
    setFreeEntry(true); setEntryText(""); setDescription("");
    setEditingId(""); requestId.current = "";
  };
  const openAdd = () => {
    setMsg("");
    if (!user) { setNeedLogin(true); setShowForm(false); return; }
    setNeedLogin(false); resetForm(); setShowForm(true); setTimeout(()=>document.getElementById("event-form")?.scrollIntoView({behavior:"smooth",block:"start"}),60);
  };
  const openEdit = (e: VillageEvent) => {
    setMenuId(""); setMsg(""); setNeedLogin(false);
    setEditingId(e.id); setTitle(e.title); setPhoto(e.image || ""); setDate(e.date); setEndDate(e.endDate || "");
    setStartTime(e.startTime || ""); setEndTime(e.endTime || ""); setPlace(e.place || "");
    setUpazila(e.upazila || ""); setVillage(e.village || ""); setDistrict(e.district || ""); setCountry(e.country || ""); setOrganizer(e.organizer || "");
    setFreeEntry(e.freeEntry !== false); setEntryText(e.entryText || ""); setDescription(e.description || "");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const save = async () => {
    if (busy) return;
    if (!user) { setNeedLogin(true); return; }
    if (!title.trim() || !date) { setMsg("Write the event name and pick the date first."); return; }
    const today = new Date(); const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
    if (date < todayStr) { setMsg("Pick a date from today onwards."); return; }
    if (endDate && endDate < date) { setMsg("End date must be on or after the start date."); return; }
    if ((!endDate || endDate === date) && startTime && endTime && endTime <= startTime) { setMsg("End time must be after start time."); return; }
    setBusy(true); setMsg(editingId ? "Saving..." : "Posting event...");
    try {
      const saved = await loadProfile(user.uid);
      const data = {
        title: title.trim(), image: photo, date, endDate: endDate || date, startTime, endTime,
        place: "", upazila: upazila.trim(), village: village.trim(), district: district.trim(), country,
        organizer: organizer.trim(), freeEntry, entryText: entryText.trim(),
        description: description.trim(),
        author: saved.name || user.displayName || "A Storyteller",
        authorId: user.uid, authorPhoto: saved.photo || user.photoURL || "",
      };
      if (editingId) { await updateEvent(editingId, data); setEvents((prev) => (prev ?? []).map((e) => e.id === editingId ? { ...e, ...data } : e)); }
      else {
        if (!requestId.current) requestId.current = `${user.uid}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        const newId = await createEvent(data, requestId.current);
        setEvents((prev) => [{ id: newId, ...data } as VillageEvent, ...(prev ?? []).filter((e) => e.id !== newId)]);
      }
      setQuery("");
      setMsg(editingId ? "Event saved." : "Event posted!");
      resetForm(); setShowForm(false);
      await load();
    } catch (e: any) { setMsg(errText(e)); }
    finally { setBusy(false); }
  };
  const remove = async (id: string) => {
    setConfirmDeleteId(""); setMenuId("");
    try { await deleteEvent(id); setEvents((prev) => (prev ?? []).filter((e) => e.id !== id)); }
    catch (e: any) { setMsg(errText(e)); }
  };

  return (
    <main className="relative mx-auto min-h-screen max-w-7xl px-6 pb-28 pt-32">
      {/* Background photo chosen by boss; later replaced by her video. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/events-bg.webp" alt="" aria-hidden="true" className="fixed inset-0 -z-10 h-full w-full object-cover" />
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-black/60 via-[#04100b]/55 to-black/75" />

      <div className="liquid-glass mx-auto max-w-2xl px-6 py-10 text-center backdrop-blur-md">
        <p className="text-[11px] uppercase tracking-[0.4em] text-glow">Living Culture Exchange</p>
        <h1 className="gold-text mt-3 font-display text-6xl leading-tight">Events</h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-cream/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]">
          Village programmes announced before they happen — so everyone
          knows the date, time and place in advance.
        </p>
        <button type="button" onClick={openAdd} className="btn-outline neon-login mt-7 bg-black/40">
          Add Event
        </button>
        <div className="relative mt-6">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-glow"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events, place, village or district..." className="liquid-glass w-full py-3 pl-12 pr-5 text-left text-cream outline-none placeholder:text-cream/50 focus:border-glow" />
        </div>
      </div>

      {needLogin && (
        <div className="liquid-glass mx-auto mt-8 max-w-md bg-black/30 p-8 text-center backdrop-blur-md">
          <p className="font-display text-2xl">Login to add an event</p>
          <p className="mt-2 text-cream/80">Announce your village programme before the day.</p>
          <a href="/login" className="btn-outline neon-login mt-6 inline-block bg-black/40">Continue with Google</a>
        </div>
      )}

      {showForm && user && (
        <form id="event-form" className="liquid-glass mx-auto mt-8 scroll-mt-24 flex max-w-2xl flex-col gap-4 p-6 backdrop-blur-md" onSubmit={(e) => e.preventDefault()}>
          <h2 className="gold-text text-center font-display text-3xl">{editingId ? "Edit Event" : "Add Event"}</h2>
          <label className="block"><span className={label}>Event Name</span>
            <input placeholder="Event name" className={input} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <PhotoPicker photo={photo} setPhoto={setPhoto} />
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block"><span className={label}>Start Date</span>
              <GlassDate value={date} onChange={setDate} inputClass={input} /></label>
            <label className="block"><span className={label}>End Date</span>
              <GlassDate value={endDate} onChange={setEndDate} inputClass={input} /></label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block"><span className={label}>Village</span>
              <input placeholder="Village" className={input} value={village} onChange={(e) => setVillage(e.target.value)} /></label>
            <label className="block"><span className={label}>Sub-district</span>
              <input placeholder="Sub-district" className={input} value={upazila} onChange={(e) => setUpazila(e.target.value)} /></label>
            <label className="block"><span className={label}>District</span>
              <input placeholder="District" className={input} value={district} onChange={(e) => setDistrict(e.target.value)} /></label>
            <label className="block"><span className={label}>Country</span>
              <select className={input} value={country} onChange={(e) => setCountry(e.target.value)}><option value="">Select country</option><option value="Bangladesh">Bangladesh</option><option value="India">India</option><option value="Pakistan">Pakistan</option><option value="Nepal">Nepal</option><option value="Bhutan">Bhutan</option><option value="Sri Lanka">Sri Lanka</option><option value="Myanmar">Myanmar</option><option value="Thailand">Thailand</option><option value="Malaysia">Malaysia</option><option value="Indonesia">Indonesia</option><option value="Vietnam">Vietnam</option><option value="Philippines">Philippines</option><option value="China">China</option><option value="Japan">Japan</option><option value="South Korea">South Korea</option><option value="United Kingdom">United Kingdom</option><option value="United States">United States</option><option value="Canada">Canada</option><option value="Australia">Australia</option><option value="Germany">Germany</option><option value="France">France</option><option value="Italy">Italy</option><option value="Spain">Spain</option><option value="Netherlands">Netherlands</option><option value="Sweden">Sweden</option><option value="Norway">Norway</option><option value="Denmark">Denmark</option><option value="Finland">Finland</option><option value="Switzerland">Switzerland</option><option value="Austria">Austria</option><option value="Belgium">Belgium</option><option value="Portugal">Portugal</option><option value="Greece">Greece</option><option value="Turkey">Turkey</option><option value="Saudi Arabia">Saudi Arabia</option><option value="United Arab Emirates">United Arab Emirates</option><option value="Qatar">Qatar</option><option value="Kuwait">Kuwait</option><option value="Oman">Oman</option><option value="Bahrain">Bahrain</option><option value="Egypt">Egypt</option><option value="South Africa">South Africa</option><option value="Nigeria">Nigeria</option><option value="Kenya">Kenya</option><option value="Brazil">Brazil</option><option value="Argentina">Argentina</option><option value="Mexico">Mexico</option><option value="Chile">Chile</option><option value="Peru">Peru</option><option value="Colombia">Colombia</option><option value="Russia">Russia</option><option value="Ukraine">Ukraine</option><option value="Poland">Poland</option><option value="Czech Republic">Czech Republic</option><option value="Hungary">Hungary</option><option value="Romania">Romania</option><option value="Bulgaria">Bulgaria</option><option value="Croatia">Croatia</option><option value="Serbia">Serbia</option><option value="New Zealand">New Zealand</option><option value="Singapore">Singapore</option><option value="Hong Kong">Hong Kong</option><option value="Taiwan">Taiwan</option><option value="Iran">Iran</option><option value="Iraq">Iraq</option><option value="Israel">Israel</option><option value="Jordan">Jordan</option><option value="Lebanon">Lebanon</option><option value="Afghanistan">Afghanistan</option><option value="Mongolia">Mongolia</option><option value="Cambodia">Cambodia</option><option value="Laos">Laos</option><option value="Brunei">Brunei</option><option value="Maldives">Maldives</option><option value="Fiji">Fiji</option><option value="Papua New Guinea">Papua New Guinea</option></select></label>
          </div>
          <label className="block"><span className={label}>Organizer</span>
            <input placeholder="Who is organizing it?" className={input} value={organizer} onChange={(e) => setOrganizer(e.target.value)} /></label>
          <div>
            <span className={label}>Entry</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setFreeEntry(true)}
                className={`btn-outline px-4 py-2 text-xs uppercase tracking-[0.14em] ${freeEntry ? "neon-login bg-black/40" : ""}`}>Free Entry</button>
              <button type="button" onClick={() => setFreeEntry(false)}
                className={`btn-outline px-4 py-2 text-xs uppercase tracking-[0.14em] ${!freeEntry ? "neon-login bg-black/40" : ""}`}>Paid Entry</button>
            </div>
            <input placeholder={freeEntry ? "Entry note (if any)" : "Ticket price / entry details"}
              className={`${input} mt-3`} value={entryText} onChange={(e) => setEntryText(e.target.value)} />
          </div>
          <label className="block"><span className={label}>About this event</span>
            <textarea rows={4} placeholder="What is this event about? What will happen, and how?" className={`${input} resize-y leading-relaxed`}
              value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <div className="flex items-center justify-center gap-3">
            <button type="button" disabled={busy} onClick={save} className="btn-outline neon-login">
              {busy ? "Saving..." : editingId ? "Save Event" : "Post Event"}
            </button>
            <button type="button" disabled={busy} onClick={() => { setShowForm(false); resetForm(); setMsg(""); }}
              className="btn-outline px-4 py-2 text-xs uppercase tracking-[0.14em]">Cancel</button>
          </div>
          {msg && <p className="text-center text-sm text-glow">{msg}</p>}
        </form>
      )}
      {!showForm && msg && <p className="mx-auto mt-6 max-w-md text-center text-sm text-glow">{msg}</p>}

      <section className="mx-auto mt-14 max-w-5xl">
        
        {events === null ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-2" aria-label="Loading events" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="liquid-glass overflow-hidden p-3 backdrop-blur-sm sm:p-4">
                <span className="skeleton block h-24 w-full rounded-2xl sm:h-32" />
                <span className="skeleton mt-4 block h-5 w-3/4 rounded-full" />
                <span className="skeleton mt-3 block h-4 w-1/2 rounded-full" />
                <span className="skeleton mt-3 block h-4 w-2/3 rounded-full" />
              </div>
            ))}
          </div>
        ) : loadErr ? (
          <div className="liquid-glass mx-auto max-w-xl px-6 py-12 text-center backdrop-blur-md">
            <p className="leading-relaxed text-cream/90">{loadErr}</p>
          </div>
        ) : orderedEvents.length === 0 ? (
          <div className="liquid-glass mx-auto max-w-xl px-6 py-12 text-center backdrop-blur-md">
            <p className="font-display text-3xl text-cream">{query.trim() ? "No events found" : "No events yet"}</p>
            <p className="mx-auto mt-3 max-w-sm leading-relaxed text-cream/85">
              When a village programme is announced, it will appear here
              before the day — with its date, time and place.
            </p>
            <button type="button" onClick={openAdd} className="btn-outline neon-login mt-7 bg-black/40">Add Event</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-2">
            {orderedEvents.map((e, idx) => {
              const status = eventStatus(e.date, e.endTime, e.endDate);
              const showHeading = idx === 0 || eventStatus(orderedEvents[idx - 1].date, orderedEvents[idx - 1].endTime, orderedEvents[idx - 1].endDate) !== status;
              const heading = status === "Upcoming" ? "Upcoming Events" : status === "Event Day" ? "Event Day" : "Past Events";
              const mine = user && e.authorId === user.uid;
              const isAdmin = user && user.uid === ADMIN_UID;
              return (
                <>
                {showHeading && <h2 className="col-span-full mt-8 font-display text-3xl text-cream">{heading}</h2>}
                <article key={e.id} className="liquid-glass relative overflow-hidden p-3 backdrop-blur-sm sm:p-4">
                  {e.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.image} alt="" className="h-24 w-full rounded-2xl sm:h-32 object-cover" loading="lazy" />
                  )}
                  {!e.image && <img src="/events-bg.webp" alt="" className="h-24 w-full rounded-2xl sm:h-32 object-cover" loading="lazy" />}
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <span className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${
eventStatusClass(status)}`}>{status}</span>
                    {(mine || isAdmin) && (
                      <div className="relative">
                        <button aria-label="More options" onClick={() => setMenuId(menuId === e.id ? "" : e.id)}
                          className="flex h-7 w-7 min-h-0 min-w-0 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/15 p-0 text-base leading-none text-white shadow-[0_4px_16px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-2xl backdrop-saturate-150 [text-shadow:0_1px_6px_rgba(0,0,0,0.9)]">⋮</button>
                        {menuId === e.id && (
                          <div className="absolute right-0 top-9 z-20 flex flex-col items-end gap-1.5">
                            {mine && <button className={menuBtn} onClick={() => openEdit(e)}>Edit</button>}
                            <button className={menuBtn} onClick={() => { setMenuId(""); setConfirmDeleteId(e.id); }}>Delete</button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {status !== "Event Ended" && <EventCountdown date={e.date} startTime={e.startTime} endTime={e.endTime} endDate={e.endDate} className="mt-2 text-xs font-medium text-glow sm:text-sm" />}
                  <a href={`/events/${e.id}`} className="block"><h3 className="mt-2 line-clamp-2 font-display text-base leading-snug sm:text-xl text-cream">{e.title}</h3></a>
                  {(e.place || e.village || e.district) && (
                    <p className="mt-1 line-clamp-1 text-xs text-cream/85 sm:text-sm">{[e.place, e.village, e.district].filter(Boolean).join(", ")}</p>
                  )}
                  {confirmDeleteId === e.id && (
                    <div className="mt-4 rounded-2xl border border-white/40 bg-black/40 p-3 text-center backdrop-blur-2xl">
                      <p className="text-sm text-cream">Delete this event?</p>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        <button className={menuBtn} onClick={() => remove(e.id)}>Delete</button>
                        <button className={menuBtn} onClick={() => setConfirmDeleteId("")}>Cancel</button>
                      </div>
                    </div>
                  )}
                </article>
                </>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
