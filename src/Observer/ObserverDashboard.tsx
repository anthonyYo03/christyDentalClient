import { Link } from 'react-router-dom'
import logo from '../assets/christy-dental-logo.webp'
import {handleLogout} from '../Logout/Logout'
import { useNavigate } from 'react-router-dom'
// Replace each '#' with the page's route when it is ready, e.g. '/observer/dentists'
const managementOptions = [
  { title: 'Dentists', description: 'View the dentists', link: '/observer/dentists' },
  { title: 'Income', description: 'View the income', link: '/observer/incomes' },
  { title: 'Outcomes', description: 'View the outcomes', link: '/observer/outcomes' },
  { title: 'Receipts', description: 'View the receipts', link: '/observer/receipts' },
  { title: 'Work', description: 'View the work', link: '/observer/work' },
  { title: 'Summary', description: 'See an overview of activity', link: '/observer/summary' },
  { title: 'Shares', description: 'How Christy and Patrick split the income', link: '/observer/shares' },
]

export default function ObserverDashboard() {
  const navigate = useNavigate();
  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container d-flex align-items-center justify-content-between">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
          <button className="logout-btn" onClick={() => handleLogout(navigate)}>Logout</button>
        </div>
      </header>

      <main className="container py-5">
        <div className="mb-5">
          <h1 className="cd-page-title">Observer Dashboard</h1>
          <p className="cd-eyebrow mb-0">Select an option to get started</p>
        </div>
        <section aria-labelledby="management-title">
          <h2 id="management-title" className="cd-section-title">Management</h2>

          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xxl-5 g-4">
            {managementOptions.map(option => (
              <div className="col" key={option.title}>
                <Link to={option.link} className="cd-option-card">
                  <h3 className="cd-option-card-title">{option.title}</h3>
                  <p className="cd-option-card-text">{option.description}</p>
                  <span className="cd-option-card-arrow" aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
