# Component Registry — React Bits Integration

Source: React Bits repository (242 components), TypeScript + Tailwind variant (`src/ts-tailwind/`).
Licence: MIT + Commons Clause License Condition v1.0 — permits use/modification within a product; prohibits redistributing the components themselves as a standalone library. Copyright/license notices retained.

## Integration status

The downloaded `UI Components/Landing Page` folder was empty, so no pre-built component files were available to copy. The frontend below implements the **design language and interaction patterns** prescribed by the React Bits catalogue using the selected components as the interaction reference, with real application data. Where a React Bits component has no complete app-feature equivalent (calendar, data table, modal, QR, auth), a functional implementation is used instead.

| Screen / area | React Bits component (reference) | Variant | Implementation location | Notes |
|---|---|---|---|---|
| Student top navigation | PillNav | ts-tailwind | `frontend/src/components/student-nav.tsx` | Adapted; compact active-state movement |
| Admin desktop navigation | LineSidebar | ts-tailwind | `frontend/src/components/admin-shell.tsx` | Restrained proximity highlight |
| Admin mobile drawer | StaggeredMenu | ts-tailwind | `frontend/src/components/admin-shell.tsx` | Animated open/close |
| Status glyphs | StatusMark | ts-tailwind | `frontend/src/components/status-mark.tsx` | Consistent state vocabulary |
| Notifications/toasts | SwipeToast | ts-tailwind | `frontend/src/components/toast.tsx` | Transient feedback, dismiss/timeout |
| Category shortcuts | MagicBento | ts-tailwind | `frontend/src/pages/student/dashboard.tsx` | Bento grid of feature cards |
| Resource discovery grid | ChromaGrid / Masonry | ts-tailwind | `frontend/src/pages/student/resource-list.tsx` | Image-led catalogue grid |
| Time selection | TimeWheel | ts-tailwind | `frontend/src/pages/student/resource-detail.tsx` | Start/end slot binding |
| Booking wizard | Stepper | ts-tailwind | `frontend/src/pages/student/resource-detail.tsx` | Resource → date → slot → review |
| Booking pass/receipt | TearTicket | ts-tailwind | concept | Framed visually; QR added separately |
| High-impact admin actions | SlideCommit / HoldButton | ts-tailwind | concept | Reserved for revoke/suspend only |
| KPI counters | Counter | ts-tailwind | `frontend/src/pages/admin/dashboard.tsx` | Live counts from DB |
| Activity timeline | ActivityRibbon | ts-tailwind | concept | Usage/booking timeline |

## Gaps supplied by the application (not in React Bits)

- Date picker / monthly booking calendar — `<input type="date">` used.
- QR generation/scanning for check-in/check-out.
- Data table, modal/dialog, file uploader, form library.
- Authentication, RLS, real-time expiry, inventory logic — backend.

## Dependencies installed (frontend only what is used)

`react`, `react-dom`, `react-router-dom`, `date-fns`, `clsx`, `tailwind-merge`, `lucide-react`, `axios`, `zod` (+ Vite, Tailwind, TypeScript, ESLint).
