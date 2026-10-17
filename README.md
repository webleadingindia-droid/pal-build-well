# Pal Build Well – Next.js

PHP site ka Next.js (App Router) port. Design (CSS), layout, content, animations sab same hain; koi backend nahi hai.

## Run
    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

## Structure
- `app/globals.css` – original `style.css` (unchanged) + 1 chhota hover rule
- `app/page.jsx`, `about/`, `services/`, `services/[slug]/`, `portfolio/`, `contact/`
- `components/` – Navbar, Footer, Appointment popup, slider, counter, portfolio filter, forms
- `data/*.json` – saara content (services, projects, FAQs...) yahin edit karein
- Fonts (Google Fonts) aur icons (Font Awesome) original ki tarah CDN se load hote hain

## Notes
- Forms (popup + contact) sirf success message dikhate hain, data kahin send nahi hota.
- Images original ki tarah Unsplash URLs se aate hain (`images/` folder khaali tha).
