import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './Login/Login';
import AdminDashboard from './Admin/AdminDashboard';
import GetAllDentists from './Admin/AdminFunctionalities/Dentists/GetAllDentists';
import GetOneDentist from './Admin/AdminFunctionalities/Dentists/GetOneDentist';
import CreateDentist from './Admin/AdminFunctionalities/Dentists/CreateDentist';
import EditDentist from './Admin/AdminFunctionalities/Dentists/EditDentist';
import GetAllWorks from './Admin/AdminFunctionalities/Works/GetAllWorks';
import GetOneWork from './Admin/AdminFunctionalities/Works/GetOneWork';
import CreateWork from './Admin/AdminFunctionalities/Works/CreateWork';
import EditWork from './Admin/AdminFunctionalities/Works/EditWork';
import GetAllReceipts from './Admin/AdminFunctionalities/Receipts/GetAllReceipts';
import GetOneReceipts from './Admin/AdminFunctionalities/Receipts/GetOneReceipts';
import CreateReceipt from './Admin/AdminFunctionalities/Receipts/CreateReceipt';
import EditReceipt from './Admin/AdminFunctionalities/Receipts/EditReceipt';
import GetAllOutcomes from './Admin/AdminFunctionalities/Outcomes/GetAllOutcomes';
import GetOneOutcome from './Admin/AdminFunctionalities/Outcomes/GetOneOutcome';
import CreateOutcome from './Admin/AdminFunctionalities/Outcomes/CreateOutcome';
import EditOutcome from './Admin/AdminFunctionalities/Outcomes/EditOutcome';
import GetAllIncomes from './Admin/AdminFunctionalities/Incomes/GetAllIncomes';
import GetOneIncome from './Admin/AdminFunctionalities/Incomes/GetOneIncome';
import CreateIncome from './Admin/AdminFunctionalities/Incomes/CreateIncome';
import EditIncome from './Admin/AdminFunctionalities/Incomes/EditIncome';
import GetSummary from './Admin/AdminFunctionalities/Summary/GetSummary';
import GetMonthSummary from './Admin/AdminFunctionalities/Summary/GetMonthSummary';
import GetAllShares from './Admin/AdminFunctionalities/Shares/GetAllShares';
import CreateShare from './Admin/AdminFunctionalities/Shares/CreateShare';
import ObserverDashboard from './Observer/ObserverDashboard';
import ObserverGetAllDentists from './Observer/ObserverFunctionalities/Dentists/ObserverGetAllDentists';
import ObserverGetOneDentist from './Observer/ObserverFunctionalities/Dentists/ObserverGetOneDentist';
import ObserverGetAllWorks from './Observer/ObserverFunctionalities/Works/ObserverGetAllWorks';
import ObserverGetOneWork from './Observer/ObserverFunctionalities/Works/ObserverGetOneWork';
import ObserverGetAllReceipts from './Observer/ObserverFunctionalities/Receipts/ObserverGetAllReceipts';
import ObserverGetOneReceipts from './Observer/ObserverFunctionalities/Receipts/ObserverGetOneReceipts';
import ObserverGetAllOutcomes from './Observer/ObserverFunctionalities/Outcomes/ObserverGetAllOutcomes';
import ObserverGetOneOutcome from './Observer/ObserverFunctionalities/Outcomes/ObserverGetOneOutcome';
import ObserverGetAllIncomes from './Observer/ObserverFunctionalities/Incomes/ObserverGetAllIncomes';
import ObserverGetOneIncome from './Observer/ObserverFunctionalities/Incomes/ObserverGetOneIncome';
import ObserverGetSummary from './Observer/ObserverFunctionalities/Summary/ObserverGetSummary';
import ObserverGetMonthSummary from './Observer/ObserverFunctionalities/Summary/ObserverGetMonthSummary';
import ObserverGetAllShares from './Observer/ObserverFunctionalities/Shares/ObserverGetAllShares';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
     <>
   <BrowserRouter>
      <Toaster position='top-right' />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/adminDashboard" element={<AdminDashboard />} />
        <Route path="/dentists" element={<GetAllDentists />} />
        <Route path="/dentists/create" element={<CreateDentist />} />
        <Route path="/dentists/:id" element={<GetOneDentist />} />
        <Route path="/dentists/:id/edit" element={<EditDentist />} />
        <Route path="/work" element={<GetAllWorks />} />
        <Route path="/work/create" element={<CreateWork />} />
        <Route path="/work/:id" element={<GetOneWork />} />
        <Route path="/work/:id/edit" element={<EditWork />} />
        <Route path="/receipts" element={<GetAllReceipts />} />
        <Route path="/receipts/create" element={<CreateReceipt />} />
        <Route path="/receipts/:id" element={<GetOneReceipts />} />
        <Route path="/receipts/:id/edit" element={<EditReceipt />} />
        <Route path="/outcomes" element={<GetAllOutcomes />} />
        <Route path="/outcomes/create" element={<CreateOutcome />} />
        <Route path="/outcomes/:id" element={<GetOneOutcome />} />
        <Route path="/outcomes/:id/edit" element={<EditOutcome />} />
        <Route path="/incomes" element={<GetAllIncomes />} />
        <Route path="/incomes/create" element={<CreateIncome />} />
        <Route path="/incomes/:id" element={<GetOneIncome />} />
        <Route path="/incomes/:id/edit" element={<EditIncome />} />
        <Route path="/summary" element={<GetSummary />} />
        <Route path="/summary/:month" element={<GetMonthSummary />} />
        <Route path="/shares" element={<GetAllShares />} />
        <Route path="/shares/create" element={<CreateShare />} />
        <Route path="/observerDashboard" element={<ObserverDashboard />} />
        <Route path="/observer/dentists" element={<ObserverGetAllDentists />} />
        <Route path="/observer/dentists/:id" element={<ObserverGetOneDentist />} />
        <Route path="/observer/work" element={<ObserverGetAllWorks />} />
        <Route path="/observer/work/:id" element={<ObserverGetOneWork />} />
        <Route path="/observer/receipts" element={<ObserverGetAllReceipts />} />
        <Route path="/observer/receipts/:id" element={<ObserverGetOneReceipts />} />
        <Route path="/observer/outcomes" element={<ObserverGetAllOutcomes />} />
        <Route path="/observer/outcomes/:id" element={<ObserverGetOneOutcome />} />
        <Route path="/observer/incomes" element={<ObserverGetAllIncomes />} />
        <Route path="/observer/incomes/:id" element={<ObserverGetOneIncome />} />
        <Route path="/observer/summary" element={<ObserverGetSummary />} />
        <Route path="/observer/summary/:month" element={<ObserverGetMonthSummary />} />
        <Route path="/observer/shares" element={<ObserverGetAllShares />} />

      </Routes>
    </BrowserRouter>
   </>
  );
}

export default App;
