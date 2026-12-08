import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc, collection, doc, getDoc, onSnapshot, query, setDoc,
  serverTimestamp, updateDoc, where,
} from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import './app.css';

type Listing = {
  id: string; hostId: string; hostName: string; title: string; description: string;
  city: string; address: string; capacity: number; pricePerNight: number;
  photos: string[]; visibility: 'active' | 'paused'; createdAt?: unknown;
  category?: string; rating?: number; reviewCount?: number; badge?: string; demoSeed?: boolean;
};
type Booking = {
  id: string; listingId: string; listingTitle: string; listingCity: string;
  listingPhotoUrl: string; guestId: string; guestName: string; hostId: string;
  hostName: string; checkInDate: string; checkOutDate: string; guestsCount: number;
  nightsCount: number; pricePerNight: number; subtotal: number; serviceFee: number;
  total: number; status: 'pending' | 'confirmed' | 'cancelled' | 'rejected';
};

const money = (n: number) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }).format(n);

const fallbackPhoto = 'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=1000&q=85';

const demoListings: Listing[] = [
  { id: 'demo-cusco-loft', hostId: 'hospeda-demo-host', hostName: 'Hospeda Anfitrión', title: 'Loft con vista a los tejados de Cusco', description: 'Un espacio cálido a pocos minutos de la Plaza de Armas. Despierta con vistas a los tejados históricos y disfruta de una estadía cómoda en el corazón de la ciudad.', city: 'Cusco', address: 'Centro histórico, Cusco', capacity: 3, pricePerNight: 220, photos: ['https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=1200&q=85'], visibility: 'active', category: 'Ciudad', rating: 4.92, reviewCount: 48, badge: 'Favorito entre huéspedes', demoSeed: true },
  { id: 'demo-miraflores', hostId: 'hospeda-demo-host', hostName: 'Hospeda Anfitrión', title: 'Apartamento moderno cerca del malecón', description: 'Departamento luminoso en Miraflores, ideal para descubrir restaurantes, cafés y el malecón de Lima. Incluye cocina equipada y espacio de trabajo.', city: 'Lima', address: 'Miraflores, Lima', capacity: 4, pricePerNight: 185, photos: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85'], visibility: 'active', category: 'Ciudad', rating: 4.88, reviewCount: 32, badge: 'Excelente ubicación', demoSeed: true },
  { id: 'demo-arequipa', hostId: 'hospeda-demo-host', hostName: 'Hospeda Anfitrión', title: 'Casa blanca con encanto arequipeño', description: 'Una estancia tranquila con detalles de sillar, patio privado y una ubicación perfecta para recorrer el centro histórico de Arequipa.', city: 'Arequipa', address: 'Centro histórico, Arequipa', capacity: 5, pricePerNight: 260, photos: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85'], visibility: 'active', category: 'Ciudad', rating: 4.96, reviewCount: 61, badge: 'Diseño destacado', demoSeed: true },
  { id: 'demo-paracas', hostId: 'hospeda-demo-host', hostName: 'Hospeda Anfitrión', title: 'Bungalow junto al mar en Paracas', description: 'Desconecta frente al océano en un bungalow privado. Perfecto para escapadas de fin de semana, paseos en bote y atardeceres inolvidables.', city: 'Paracas', address: 'Zona costera, Paracas', capacity: 3, pricePerNight: 320, photos: ['https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1200&q=85'], visibility: 'active', category: 'Playa', rating: 4.91, reviewCount: 27, badge: 'Escapada ideal', demoSeed: true },
  { id: 'demo-mancora', hostId: 'hospeda-demo-host', hostName: 'Hospeda Anfitrión', title: 'Casa tropical con piscina en Máncora', description: 'Disfruta del norte peruano en una casa rodeada de vegetación, con piscina y espacios abiertos para descansar después de un día de playa.', city: 'Máncora', address: 'Las Pocitas, Máncora', capacity: 6, pricePerNight: 390, photos: ['https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200&q=85'], visibility: 'active', category: 'Playa', rating: 4.89, reviewCount: 39, badge: 'Ideal para grupos', demoSeed: true },
  { id: 'demo-valle-sagrado', hostId: 'hospeda-demo-host', hostName: 'Hospeda Anfitrión', title: 'Cabaña de montaña en el Valle Sagrado', description: 'Refúgiate entre montañas y naturaleza. Una cabaña acogedora con terraza, vistas al paisaje andino y acceso a rutas de aventura.', city: 'Urubamba', address: 'Valle Sagrado, Cusco', capacity: 4, pricePerNight: 285, photos: ['https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1200&q=85'], visibility: 'active', category: 'Naturaleza', rating: 4.97, reviewCount: 54, badge: 'Rodeado de naturaleza', demoSeed: true },
];
const categories = ['Todos', 'Ciudad', 'Playa', 'Naturaleza'];


export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profileName, setProfileName] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [tab, setTab] = useState<'explore' | 'favorites' | 'bookings' | 'host' | 'profile'>('explore');
  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hostBookings, setHostBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('hospeda-favorites') || '[]') as string[]; } catch { return []; } });
  const [sortBy, setSortBy] = useState<'recommended' | 'price-low' | 'price-high'>('recommended');
  const [selected, setSelected] = useState<Listing | null>(null);
  const [showPublish, setShowPublish] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [listingForm, setListingForm] = useState({ title: '', city: '', address: '', description: '', price: '150', capacity: '2', photo: '' });
  const [bookingForm, setBookingForm] = useState({ checkIn: '', checkOut: '', guests: '1' });

  useEffect(() => onAuthStateChanged(auth, async (current) => {
    setUser(current);
    if (current) {
      const snap = await getDoc(doc(db, 'users', current.uid));
      setProfileName(snap.exists() ? String(snap.data().displayName || current.displayName || '') : current.displayName || '');
    } else setProfileName('');
    setAuthLoading(false);
  }), []);

  useEffect(() => {
    const q = query(collection(db, 'listings'), where('visibility', '==', 'active'));
    return onSnapshot(q, (snapshot) => {
      setListings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Listing)));
    }, (error) => setNotice(`No se pudieron cargar los alojamientos: ${error.message}`));
  }, []);



  useEffect(() => {
    if (!user) { setBookings([]); setHostBookings([]); return; }
    const stopGuest = onSnapshot(query(collection(db, 'bookings'), where('guestId', '==', user.uid)), (snapshot) => {
      setBookings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Booking)));
    }, (error) => setNotice(`No se pudieron cargar tus reservas: ${error.message}`));
    const stopHost = onSnapshot(query(collection(db, 'bookings'), where('hostId', '==', user.uid)), (snapshot) => {
      setHostBookings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Booking)));
    }, (error) => setNotice(`No se pudieron cargar las solicitudes recibidas: ${error.message}`));
    return () => { stopGuest(); stopHost(); };
  }, [user]);

  const visibleListings = useMemo(() => {
    const merged = new Map<string, Listing>();
    demoListings.forEach((item) => merged.set(item.id, item));
    listings.forEach((item) => merged.set(item.id, item));
    return Array.from(merged.values()).filter((item) => item.visibility === 'active');
  }, [listings]);
  const filtered = useMemo(() => {
    const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const queryText = normalize(search.trim());
    const result = visibleListings.filter((l) =>
      (!queryText || normalize(`${l.title} ${l.city} ${l.description}`).includes(queryText)) &&
      (activeCategory === 'Todos' || l.category === activeCategory) &&
      (tab !== 'favorites' || favoriteIds.includes(l.id)));
    if (sortBy === 'price-low') result.sort((a, b) => a.pricePerNight - b.pricePerNight);
    if (sortBy === 'price-high') result.sort((a, b) => b.pricePerNight - a.pricePerNight);
    return result;
  }, [visibleListings, search, activeCategory, tab, favoriteIds, sortBy]);
  const hostListings = useMemo(() => listings.filter((l) => l.hostId === user?.uid), [listings, user]);

  useEffect(() => { localStorage.setItem('hospeda-favorites', JSON.stringify(favoriteIds)); }, [favoriteIds]);
  function toggleFavorite(id: string) {
    setFavoriteIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function submitAuth(e: FormEvent) {
    e.preventDefault(); setBusy(true); setNotice('');
    try {
      if (mode === 'register') {
        const credential = await createUserWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        await updateProfile(credential.user, { displayName: authForm.name.trim() });
        await setDoc(doc(db, 'users', credential.user.uid), {
          uid: credential.user.uid, displayName: authForm.name.trim(), email: authForm.email.trim(),
          phone: null, photoUrl: null, role: 'user', activeMode: 'guest', suspended: false,
          verified: false, favoriteListingIds: [], createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
        setNotice('¡Tu cuenta fue creada correctamente!'); setShowAuth(false);
      } else {
        await signInWithEmailAndPassword(auth, authForm.email.trim(), authForm.password);
        setNotice('¡Bienvenido a Hospeda!'); setShowAuth(false);
      }


    } catch (err) {
      console.error('ERROR DE AUTENTICACIÓN:', err);

      setNotice(
        err instanceof Error
          ? friendlyError(err.message)
          : 'No se pudo completar la operación.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function publishListing(e: FormEvent) {
    e.preventDefault(); if (!user) return;
    setBusy(true); setNotice('');
    try {
      await addDoc(collection(db, 'listings'), {
        hostId: user.uid, hostName: profileName || user.displayName || 'Anfitrión',
        hostPhotoUrl: user.photoURL || null, hostVerified: false, hostSuspended: false,
        title: listingForm.title.trim(), description: listingForm.description.trim(),
        spaceType: 'apartment', category: 'Ciudad', city: listingForm.city.trim(),
        cityNormalized: listingForm.city.trim().toLowerCase(), address: listingForm.address.trim(),
        capacity: Number(listingForm.capacity), bedrooms: 1, beds: 1, bathrooms: 1,
        amenities: ['wifi'], photos: listingForm.photo.trim() ? [listingForm.photo.trim()] : [],
        pricePerNight: Number(listingForm.price), bookingMode: 'manual', visibility: 'active',
        ratingSum: 0, reviewCount: 0, lastReviewId: null,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      setShowPublish(false); setListingForm({ title: '', city: '', address: '', description: '', price: '150', capacity: '2', photo: '' });
      setNotice('¡Alojamiento publicado! Ya aparece en Explorar.');
    } catch (err) { setNotice(err instanceof Error ? friendlyError(err.message) : 'No se pudo publicar.'); }
    finally { setBusy(false); }
  }

  async function reserve(e: FormEvent) {
    e.preventDefault();

    if (!user || !selected) return;

    const start = new Date(`${bookingForm.checkIn}T12:00:00`);
    const end = new Date(`${bookingForm.checkOut}T12:00:00`);

    const nights = Math.round(
      (end.getTime() - start.getTime()) / 86400000
    );

    const guests = Number(bookingForm.guests);
    const isDemo =
      selected.demoSeed === true ||
      selected.hostId === 'hospeda-demo-host';

    if (
      !bookingForm.checkIn ||
      !bookingForm.checkOut ||
      nights < 1 ||
      nights > 30
    ) {
      setNotice('Selecciona fechas válidas. La estadía debe ser de 1 a 30 noches.');
      return;
    }

    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > selected.capacity
    ) {
      setNotice(`Este alojamiento admite hasta ${selected.capacity} huéspedes.`);
      return;
    }

    if (selected.hostId === user.uid && !isDemo) {
      setNotice('No puedes reservar tu propio alojamiento.');
      return;
    }

    setBusy(true);
    setNotice('');

    try {
      const subtotal = selected.pricePerNight * nights;
      const serviceFee = Math.round(subtotal * 0.1 * 100) / 100;

      const lastNight = new Date(`${bookingForm.checkOut}T12:00:00`);
      lastNight.setDate(lastNight.getDate() - 1);

      const bookingData = {
        listingId: selected.id,
        listingTitle: selected.title,
        listingCity: selected.city,
        listingPhotoUrl: selected.photos?.[0] || fallbackPhoto,

        guestId: user.uid,
        guestName: profileName || user.displayName || 'Huésped',
        guestPhotoUrl: user.photoURL || null,

        hostId: selected.hostId,
        hostName: selected.hostName,

        checkInDate: bookingForm.checkIn,
        checkOutDate: bookingForm.checkOut,
        lastNightDate: lastNight.toISOString().slice(0, 10),

        adults: guests,
        children: 0,
        guestsCount: guests,

        pricePerNight: selected.pricePerNight,
        nightsCount: nights,
        subtotal,
        serviceFee,
        total: subtotal + serviceFee,

        status: isDemo ? 'confirmed' : 'pending',
        hasReview: false,
        createdAt: serverTimestamp(),
        resolvedAt: null,
        cancelledAt: null,
      };

      console.log('DATOS ENVIADOS A FIRESTORE:', bookingData);

      await addDoc(collection(db, 'bookings'), bookingData);

      setSelected(null);
      setTab('bookings');

      setNotice(
        isDemo
          ? '¡Reserva de demostración confirmada! Se guardó en Firebase.'
          : 'Solicitud enviada. El anfitrión debe confirmar tu reserva.'
      );

      setBookingForm({
        checkIn: '',
        checkOut: '',
        guests: '1',
      });

    } catch (err) {
      console.error('ERROR AL CREAR RESERVA:', err);

      setNotice(
        err instanceof Error
          ? friendlyError(err.message)
          : 'No se pudo crear la reserva.'
      );
    } finally {
      setBusy(false);
    }
  }



  async function resolveBooking(booking: Booking, status: 'confirmed' | 'rejected') {
    try { await updateDoc(doc(db, 'bookings', booking.id), { status, resolvedAt: serverTimestamp() }); setNotice(status === 'confirmed' ? 'Reserva confirmada.' : 'Reserva rechazada.'); }
    catch (err) { setNotice(err instanceof Error ? friendlyError(err.message) : 'No se pudo actualizar la reserva.'); }
  }

  async function cancelBooking(booking: Booking) {
    try { await updateDoc(doc(db, 'bookings', booking.id), { status: 'cancelled', cancelledAt: serverTimestamp() }); setNotice('Reserva cancelada.'); }
    catch (err) { setNotice(err instanceof Error ? friendlyError(err.message) : 'No se pudo cancelar.'); }
  }

  if (authLoading) return <div className="loading-screen"><div className="brand-mark">H</div><p>Preparando Hospeda...</p></div>;

  if (!user) return (
    <div className="public-site">
      <header className="public-header">
        <button className="brand" onClick={() => { setSearch(''); setActiveCategory('Todos'); }}>
          <span className="brand-mark"><span className="material-symbols-outlined">home_pin</span></span> Hospeda
        </button>
        <nav className="public-links">
          <a href="#alojamientos">Alojamientos</a>
          <a href="#destinos">Destinos</a>
          <a href="#como-funciona">Cómo funciona</a>
        </nav>
        <div className="public-actions">
          <button className="host-link" onClick={() => { setMode('register'); setShowAuth(true); }}>Conviértete en anfitrión</button>
          <button className="login-pill" onClick={() => { setMode('login'); setShowAuth(true); }}>Iniciar sesión</button>
          <button className="signup-pill" onClick={() => { setMode('register'); setShowAuth(true); }}>Regístrate</button>
        </div>
      </header>

      <main className="public-main">
        <section className="public-hero">
          <div className="hero-copy">
            <span className="eyebrow">VIAJA CERCA. DESCUBRE MÁS.</span>
            <h1>Tu próxima historia<br /><em>empieza aquí.</em></h1>
            <p>Encuentra alojamientos con personalidad en los destinos más especiales del Perú.</p>
            <div className="public-search">
              <label><span className="material-symbols-outlined">location_on</span><span><small>¿A dónde vas?</small><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cusco, Máncora, Lima..." /></span></label>
              <button onClick={() => document.getElementById('alojamientos')?.scrollIntoView({ behavior: 'smooth' })}>Explorar estancias <span className="material-symbols-outlined">arrow_forward</span></button>
            </div>
            <div className="hero-proof"><span><span className="material-symbols-outlined">verified</span> Alojamientos seleccionados</span><span><span className="material-symbols-outlined">lock</span> Reserva segura</span></div>
          </div>
          <div className="hero-art">
            <img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=90" alt="Alojamiento acogedor con terraza" />
            <div className="floating-note"><span className="material-symbols-outlined">favorite</span><div><strong>Viajes que se sienten tuyos</strong><small>Espacios únicos, experiencias reales</small></div></div>
          </div>
        </section>

        <section id="destinos" className="destinations-section">
          <div className="section-heading"><div><span className="eyebrow">INSPÍRATE PARA TU PRÓXIMO VIAJE</span><h2>Destinos para descubrir</h2><p className="muted">Escapadas inolvidables, a solo una búsqueda de distancia.</p></div></div>
          <div className="destination-grid">
            {[
              { city: 'Cusco', subtitle: 'Historia y montaña', image: 'https://images.unsplash.com/photo-1531065208531-4036c0dba3ca?w=700&q=85' },
              { city: 'Máncora', subtitle: 'Sol y playa', image: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=700&q=85' },
              { city: 'Arequipa', subtitle: 'Tradición y sabor', image: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=700&q=85' },
              { city: 'Paracas', subtitle: 'Mar y aventura', image: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=700&q=85' },
            ].map((destination) => <button className="destination-card" key={destination.city} onClick={() => { setSearch(destination.city); document.getElementById('alojamientos')?.scrollIntoView({ behavior: 'smooth' }); }}>
              <img src={destination.image} alt={destination.city} /><span><strong>{destination.city}</strong><small>{destination.subtitle}</small></span><span className="material-symbols-outlined destination-arrow">arrow_outward</span>
            </button>)}
          </div>
        </section>

        <section id="alojamientos" className="browse-section">
          <div className="section-heading browse-heading"><div><span className="eyebrow">UNA ESTANCIA A TU ESTILO</span><h2>Explora alojamientos</h2><p className="muted">Precios referenciales en soles peruanos por noche.</p></div><label className="sort-control">Ordenar por<select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}><option value="recommended">Recomendados</option><option value="price-low">Menor precio</option><option value="price-high">Mayor precio</option></select></label></div>
          <div className="category-row">
            {categories.map((category) => <button key={category} className={activeCategory === category ? 'category-chip active' : 'category-chip'} onClick={() => setActiveCategory(category)}><span className="material-symbols-outlined">{category === 'Playa' ? 'beach_access' : category === 'Naturaleza' ? 'park' : category === 'Ciudad' ? 'location_city' : 'apps'}</span>{category}</button>)}
          </div>
          <div className="public-listing-grid">
            {filtered.map((listing) => <article className="public-listing-card" key={listing.id} onClick={() => { setSelected(listing); setBookingForm({ checkIn: '', checkOut: '', guests: '1' }); }}>
              <div className="public-listing-image"><img src={listing.photos?.[0] || fallbackPhoto} alt={listing.title} />{listing.badge && <span className="listing-badge">{listing.badge}</span>}<button className={favoriteIds.includes(listing.id) ? 'favorite-btn selected' : 'favorite-btn'} aria-label="Guardar en favoritos" onClick={(e) => { e.stopPropagation(); toggleFavorite(listing.id); }}><span className="material-symbols-outlined">{favoriteIds.includes(listing.id) ? 'favorite' : 'favorite_border'}</span></button></div>
              <div className="public-listing-content"><div className="public-listing-top"><span>{listing.city}, Perú</span><span className="rating"><span className="material-symbols-outlined">star</span>{(listing.rating || 4.9).toFixed(2)} <small>({listing.reviewCount || 18})</small></span></div><h3>{listing.title}</h3><p>{listing.capacity} huéspedes · {listing.category || 'Alojamiento'}</p><div className="public-price"><strong>{money(listing.pricePerNight)}</strong><span>/ noche</span></div></div>
            </article>)}
          </div>
          {!filtered.length && <div className="empty"><h3>No encontramos alojamientos</h3><p>Prueba con otro destino o cambia la categoría seleccionada.</p><button className="outline-btn" onClick={() => { setSearch(''); setActiveCategory('Todos'); }}>Limpiar búsqueda</button></div>}
          <p className="demo-disclaimer">Los alojamientos mostrados son ejemplos de demostración para explorar Hospeda. Los precios están expresados en PEN y pueden variar.</p>
        </section>

        <section id="como-funciona" className="how-section">
          <span className="eyebrow">VIAJAR ES MÁS FÁCIL</span><h2>Todo lo que necesitas para sentirte como en casa</h2>
          <div className="how-grid"><div><span className="material-symbols-outlined">travel_explore</span><h3>Descubre</h3><p>Encuentra alojamientos según tu destino, estilo y presupuesto.</p></div><div><span className="material-symbols-outlined">event_available</span><h3>Reserva</h3><p>Consulta precios, fechas y envía tu solicitud en pocos pasos.</p></div><div><span className="material-symbols-outlined">luggage</span><h3>Disfruta</h3><p>Organiza tus viajes y consulta todas tus reservas desde tu cuenta.</p></div></div>
        </section>
      </main>
      <footer className="public-footer"><strong>Hospeda</strong><span>Encuentra tu lugar en el Perú.</span><small>© {new Date().getFullYear()} Hospeda. Proyecto demostrativo.</small></footer>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="modal public-detail-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}>×</button><img className="modal-photo" src={selected.photos?.[0] || fallbackPhoto} alt={selected.title} /><div className="modal-body"><span className="eyebrow">{selected.city}, PERÚ</span><h2>{selected.title}</h2><div className="detail-rating"><span className="material-symbols-outlined">star</span>{(selected.rating || 4.9).toFixed(2)} · {selected.reviewCount || 18} evaluaciones</div><p>{selected.description}</p><p className="muted">Hasta {selected.capacity} huéspedes · Anfitrión verificado de Hospeda</p><div className="price">{money(selected.pricePerNight)} <small>/ noche</small></div><div className="notice">Inicia sesión o crea una cuenta para consultar fechas y guardar tu reserva.</div><button className="primary-btn full" onClick={() => { setMode('login'); setShowAuth(true); }}>Iniciar sesión para reservar</button></div></section></div>}

      {showAuth && <div className="modal-backdrop auth-backdrop" onClick={() => setShowAuth(false)}><section className="modal auth-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setShowAuth(false)}>×</button><div className="auth-modal-brand"><span className="brand-mark">H</span><strong>Hospeda</strong></div><span className="eyebrow">{mode === 'login' ? 'QUÉ BUENO TENERTE DE VUELTA' : 'EMPIEZA TU EXPERIENCIA'}</span><h2>{mode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}</h2><p className="muted">{mode === 'login' ? 'Accede para guardar favoritos y gestionar tus viajes.' : 'Regístrate gratis y empieza a descubrir.'}</p><form className="auth-card" onSubmit={submitAuth}>
        {mode === 'register' && <label>Nombre completo<input required minLength={2} value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Tu nombre" /></label>}
        <label>Correo electrónico<input required type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="nombre@correo.com" /></label>
        <label>Contraseña<input required minLength={6} type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Mínimo 6 caracteres" /></label>
        {notice && <div className="notice">{notice}</div>}
        <button className="primary-btn full" disabled={busy}>{busy ? 'Procesando...' : mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</button>
      </form><p className="switch-auth">{mode === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes una cuenta?'} <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setNotice(''); }}>{mode === 'login' ? 'Regístrate' : 'Inicia sesión'}</button></p></section></div>}
    </div>
  );

  return (
    <div className="app-shell">
      <header className="topbar"><button className="brand" onClick={() => setTab('explore')}><span className="brand-mark">H</span> hospeda</button><nav className="desktop-nav"><button className={tab === 'explore' ? 'active' : ''} onClick={() => setTab('explore')}>Explorar</button><button className={tab === 'favorites' ? 'active' : ''} onClick={() => setTab('favorites')}>Favoritos</button><button className={tab === 'bookings' ? 'active' : ''} onClick={() => setTab('bookings')}>Mis reservas</button><button className={tab === 'host' ? 'active' : ''} onClick={() => setTab('host')}>Anfitrión</button></nav><button className="user-chip" onClick={() => setTab('profile')}><span className="avatar">{(profileName || user.email || 'H').slice(0, 1).toUpperCase()}</span><span>{profileName || 'Mi cuenta'}</span></button></header>
      <main className="main-content">
        {notice && <div className="notice global-notice"><span>{notice}</span><button onClick={() => setNotice('')}>×</button></div>}
        {tab === 'explore' && <><section className="hero"><div><span className="eyebrow">DESCUBRE · DESCANSA · DISFRUTA</span><h1>Encuentra un lugar<br /><em>para sentirte en casa.</em></h1><p>Estancias únicas para cada viaje, momento y aventura.</p></div><div className="search-box"><span>⌕</span><input aria-label="Buscar destino" placeholder="¿A dónde quieres ir?" value={search} onChange={e => setSearch(e.target.value)} /><button onClick={() => setSearch(search.trim())}>Buscar</button></div></section><div className="section-heading"><div><span className="eyebrow">SELECCIÓN HOSPEDA</span><h2>Alojamientos para descubrir</h2><p className="muted">Destinos peruanos · precios por noche en soles</p></div><span className="muted">{filtered.length} lugares</span></div><div className="category-row">{categories.map(c => <button key={c} className={activeCategory === c ? 'category-chip active' : 'category-chip'} onClick={() => setActiveCategory(c)}><span className="material-symbols-outlined">{c === 'Playa' ? 'beach_access' : c === 'Naturaleza' ? 'park' : c === 'Ciudad' ? 'location_city' : 'apps'}</span>{c}</button>)}</div>{filtered.length ? <div className="listing-grid">{filtered.map(l => <article className="listing-card" key={l.id} onClick={() => setSelected(l)}><div className="listing-photo"><img src={l.photos?.[0] || fallbackPhoto} alt={l.title} /><span className="photo-tag">{l.badge || 'Hospeda'}</span><button className={favoriteIds.includes(l.id) ? 'favorite-btn selected' : 'favorite-btn'} onClick={e => { e.stopPropagation(); toggleFavorite(l.id) }}><span className="material-symbols-outlined">{favoriteIds.includes(l.id) ? 'favorite' : 'favorite_border'}</span></button></div><div className="listing-info"><div className="listing-meta"><span>{l.city}</span><span>★ {(l.rating || 4.9).toFixed(2)}</span></div><h3>{l.title}</h3><p>{l.capacity} huéspedes · {l.category || 'Alojamiento'}</p><div className="price">{money(l.pricePerNight)} <small>/ noche</small></div></div></article>)}</div> : <div className="empty"><div>⌂</div><h3>No encontramos alojamientos</h3><p>Prueba con otro destino o cambia la categoría.</p><button className="primary-btn" onClick={() => { setSearch(''); setActiveCategory('Todos') }}>Limpiar filtros</button></div>}<p className="demo-disclaimer">Los alojamientos de demostración sirven para probar búsquedas y reservas. Las reservas de muestra se confirman automáticamente.</p></>}
        {tab === 'favorites' && <><div className="page-heading"><span className="eyebrow">TUS LUGARES GUARDADOS</span><h1>Favoritos</h1><p>Guarda los alojamientos que te gustaría visitar.</p></div>{filtered.length ? <div className="listing-grid">{filtered.map(l => <article className="listing-card" key={l.id} onClick={() => setSelected(l)}><div className="listing-photo"><img src={l.photos?.[0] || fallbackPhoto} alt={l.title} /><button className="favorite-btn selected" onClick={e => { e.stopPropagation(); toggleFavorite(l.id) }}><span className="material-symbols-outlined">favorite</span></button></div><div className="listing-info"><div className="listing-meta"><span>{l.city}</span><span>★ {(l.rating || 4.9).toFixed(2)}</span></div><h3>{l.title}</h3><div className="price">{money(l.pricePerNight)} <small>/ noche</small></div></div></article>)}</div> : <div className="empty"><div>♡</div><h3>Aún no guardaste favoritos</h3><p>Explora alojamientos y pulsa el corazón para guardarlos aquí.</p><button className="primary-btn" onClick={() => setTab('explore')}>Explorar alojamientos</button></div>}</>}

        {tab === 'bookings' && <><div className="page-heading"><span className="eyebrow">TUS VIAJES</span><h1>Mis reservas</h1><p>Consulta el estado de tus solicitudes y próximos viajes.</p></div>{bookings.length ? <div className="booking-list">{bookings.map(b => <div className="booking-card" key={b.id}><img src={b.listingPhotoUrl || fallbackPhoto} alt="" /><div className="booking-detail"><span className={`status ${b.status}`}>{statusLabel(b.status)}</span><h3>{b.listingTitle}</h3><p>{b.listingCity} · {b.checkInDate} — {b.checkOutDate}</p><strong>{money(b.total)} · {b.nightsCount} noches</strong></div>{b.status === 'pending' && <button className="outline-btn" onClick={() => cancelBooking(b)}>Cancelar</button>}</div>)}</div> : <div className="empty"><div>✧</div><h3>Todavía no tienes reservas</h3><p>Cuando reserves un alojamiento, lo encontrarás aquí.</p><button className="primary-btn" onClick={() => setTab('explore')}>Explorar alojamientos</button></div>}</>}
        {tab === 'host' && <><div className="page-heading host-heading"><div><span className="eyebrow">ESPACIO DE ANFITRIÓN</span><h1>Comparte tu espacio</h1><p>Publica tu alojamiento y recibe solicitudes de reserva.</p></div><button className="primary-btn" onClick={() => setShowPublish(true)}>＋ Publicar alojamiento</button></div><div className="host-stats"><div><span>Alojamientos publicados</span><strong>{hostListings.length}</strong></div><div><span>Reservas recibidas</span><strong>{hostBookings.length}</strong></div><div><span>Comisión Hospeda</span><strong>10%</strong></div></div><div className="section-heading"><h2>Tus alojamientos</h2></div>{hostListings.length ? <div className="listing-grid">{hostListings.map(l => <article className="listing-card" key={l.id}><div className="listing-photo"><img src={l.photos?.[0] || fallbackPhoto} alt={l.title} /></div><div className="listing-info"><div className="listing-meta"><span>{l.city}</span><span className="status confirmed">Publicado</span></div><h3>{l.title}</h3><div className="price">{money(l.pricePerNight)} <small>/ noche</small></div></div></article>)}</div> : <div className="empty compact"><div>⌂</div><h3>Aún no publicaste un alojamiento</h3><p>Completa los datos básicos y empieza a recibir huéspedes.</p><button className="primary-btn" onClick={() => setShowPublish(true)}>Publicar mi alojamiento</button></div>}<div className="section-heading"><h2>Solicitudes recibidas</h2></div>{hostBookings.length ? <div className="booking-list">{hostBookings.map(b => <div className="booking-card" key={b.id}><img src={b.listingPhotoUrl || fallbackPhoto} alt="" /><div className="booking-detail"><span className={`status ${b.status}`}>{statusLabel(b.status)}</span><h3>{b.listingTitle}</h3><p>Huésped: {b.guestName} · {b.checkInDate} — {b.checkOutDate}</p><strong>{money(b.total)} · {b.nightsCount} noches</strong></div>{b.status === 'pending' && <div className="host-actions"><button className="primary-btn" onClick={() => resolveBooking(b, 'confirmed')}>Aceptar</button><button className="outline-btn" onClick={() => resolveBooking(b, 'rejected')}>Rechazar</button></div>}</div>)}</div> : <p className="muted">Cuando recibas solicitudes de reserva, aparecerán aquí.</p>}</>}
        {tab === 'profile' && <><div className="page-heading"><span className="eyebrow">TU CUENTA</span><h1>Hola, {profileName || user.displayName || 'viajero'}.</h1><p>Administra tu sesión y tus datos de acceso.</p></div><div className="profile-card"><div className="profile-avatar">{(profileName || user.email || 'H').slice(0, 1).toUpperCase()}</div><div><h2>{profileName || user.displayName}</h2><p>{user.email}</p><span className="status confirmed">Cuenta activa</span></div></div><button className="outline-btn logout-btn" onClick={() => signOut(auth)}>Cerrar sesión</button></>}
      </main>
      <footer className="footer">© {new Date().getFullYear()} Hospeda <span>Encuentra tu lugar en el mundo.</span></footer>
      <nav className="mobile-nav"><button className={tab === 'explore' ? 'active' : ''} onClick={() => setTab('explore')}>⌂<small>Explorar</small></button><button className={tab === 'favorites' ? 'active' : ''} onClick={() => setTab('favorites')}>♡<small>Favoritos</small></button><button className={tab === 'bookings' ? 'active' : ''} onClick={() => setTab('bookings')}>▤<small>Reservas</small></button><button className={tab === 'host' ? 'active' : ''} onClick={() => setTab('host')}>＋<small>Anfitrión</small></button><button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>◉<small>Perfil</small></button></nav>
      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}>×</button><img className="modal-photo" src={selected.photos?.[0] || fallbackPhoto} alt={selected.title} /><div className="modal-body"><span className="eyebrow">{selected.city}</span><h2>{selected.title}</h2><p>{selected.description}</p><p className="muted">Hasta {selected.capacity} huéspedes · Anfitrión: {selected.hostName}</p><div className="price">{money(selected.pricePerNight)} <small>/ noche</small></div>{user.uid === selected.hostId && !selected.demoSeed ? <p className="notice">Este es tu alojamiento.</p> : <><div className="detail-rating"><span className="material-symbols-outlined">star</span>{(selected.rating || 4.9).toFixed(2)} · {selected.reviewCount || 18} evaluaciones</div>{selected.demoSeed && <p className="notice">Alojamiento de demostración: la reserva se confirmará automáticamente.</p>}<form className="booking-form" onSubmit={reserve}><label>Entrada<input type="date" required min={new Date().toISOString().slice(0, 10)} value={bookingForm.checkIn} onChange={e => setBookingForm({ ...bookingForm, checkIn: e.target.value })} /></label><label>Salida<input type="date" required min={bookingForm.checkIn || new Date().toISOString().slice(0, 10)} value={bookingForm.checkOut} onChange={e => setBookingForm({ ...bookingForm, checkOut: e.target.value })} /></label><label>Huéspedes<input type="number" min="1" max={selected.capacity} value={bookingForm.guests} onChange={e => setBookingForm({ ...bookingForm, guests: e.target.value })} /></label>{bookingForm.checkIn && bookingForm.checkOut && (() => { const n = Math.round((new Date(`${bookingForm.checkOut}T12:00:00`).getTime() - new Date(`${bookingForm.checkIn}T12:00:00`).getTime()) / 86400000); if (n < 1 || n > 30) return <p className="notice">Selecciona una salida posterior a la entrada (máximo 30 noches).</p>; const subtotal = selected.pricePerNight * n; const fee = Math.round(subtotal * 0.1); return <div className="price-breakdown"><div><span>{money(selected.pricePerNight)} × {n} noches</span><strong>{money(subtotal)}</strong></div><div><span>Tarifa de servicio (10%)</span><strong>{money(fee)}</strong></div><div className="total"><span>Total estimado</span><strong>{money(subtotal + fee)}</strong></div></div>; })()}<button className="primary-btn full" disabled={busy}>{busy ? 'Enviando...' : selected.demoSeed ? 'Confirmar reserva' : 'Solicitar reserva'}</button></form></>}</div></section></div>}
      {showPublish && <div className="modal-backdrop" onClick={() => setShowPublish(false)}><section className="modal publish-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowPublish(false)}>×</button><div className="modal-body"><span className="eyebrow">ANFITRIÓN HOSPEDA</span><h2>Publica tu alojamiento</h2><p className="muted">Completa la información para mostrar tu espacio a los viajeros.</p><form className="publish-form" onSubmit={publishListing}><label>Nombre del alojamiento<input required minLength={4} value={listingForm.title} onChange={e => setListingForm({ ...listingForm, title: e.target.value })} placeholder="Ej. Casa con vista a la montaña" /></label><div className="form-row"><label>Ciudad<input required value={listingForm.city} onChange={e => setListingForm({ ...listingForm, city: e.target.value })} placeholder="Cusco" /></label><label>Precio por noche (S/)<input required type="number" min="20" max="20000" value={listingForm.price} onChange={e => setListingForm({ ...listingForm, price: e.target.value })} /></label></div><label>Dirección o zona<input required value={listingForm.address} onChange={e => setListingForm({ ...listingForm, address: e.target.value })} placeholder="Centro histórico" /></label><div className="form-row"><label>Capacidad<input type="number" min="1" max="16" value={listingForm.capacity} onChange={e => setListingForm({ ...listingForm, capacity: e.target.value })} /></label><label>URL de fotografía<input type="url" value={listingForm.photo} onChange={e => setListingForm({ ...listingForm, photo: e.target.value })} placeholder="https://..." /></label></div><label>Descripción<textarea required minLength={15} rows={3} value={listingForm.description} onChange={e => setListingForm({ ...listingForm, description: e.target.value })} placeholder="Describe tu espacio..." /></label><button className="primary-btn full" disabled={busy}>{busy ? 'Publicando...' : 'Publicar alojamiento'}</button></form></div></section></div>}
    </div>
  );
}

function statusLabel(status: Booking['status']) {
  return ({ pending: 'Pendiente', confirmed: 'Confirmada', cancelled: 'Cancelada', rejected: 'Rechazada' })[status];
}
function friendlyError(message: string) {
  if (message.includes('auth/email-already-in-use')) return 'Este correo ya tiene una cuenta. Inicia sesión.';
  if (message.includes('auth/invalid-credential') || message.includes('auth/wrong-password')) return 'Correo o contraseña incorrectos.';
  if (message.includes('auth/weak-password')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (message.includes('permission-denied')) return 'Firebase rechazó la operación. Revisa que hayas publicado las reglas de Firestore.';
  if (message.includes('failed-precondition')) return 'Firestore necesita un índice. Abre el enlace que aparece en la consola del navegador para crearlo.';
  return message;
}
