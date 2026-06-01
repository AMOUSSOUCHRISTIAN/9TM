/* global React, ReactDOM, Header, Hero, Marquee, Services, About, Gallery, Contact, Footer, Booking */
const { useState: useStateA } = React;

function App() {
  const [booking, setBooking] = useStateA({ open: false, svc: null });
  const open = (svc = null) => setBooking({ open: true, svc: typeof svc === "string" ? svc : null });
  const close = () => setBooking(b => ({ ...b, open: false }));

  return (
    <React.Fragment>
      <Header onBook={open} />
      <main>
        <Hero onBook={open} />
        <Marquee items={["Enregistrement", "Mix", "Master", "Compo"]}
          bg="var(--ink)" fg="var(--magenta)" />
        <Services onBook={open} />
        <About />
        <Gallery />
        <Marquee items={["Réserve ta session", "PW studio", "Genève"]}
          bg="var(--magenta)" fg="var(--ink)" dur={24} />
        <Contact onBook={open} />
      </main>
      <Footer />
      <Booking open={booking.open} initialService={booking.svc} onClose={close} />
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
