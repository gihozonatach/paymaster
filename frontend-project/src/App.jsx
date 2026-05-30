import { useEffect, useState } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000/api' });

export default function App() {
  const [signedUp, setSignedUp] = useState(false);
  const [page, setPage] = useState('employee');
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [reports, setReports] = useState(null);
  const [message, setMessage] = useState('');
  const [signupForm, setSignupForm] = useState({ email: '', password: '', fullName: '' });

  const [employeeForm, setEmployeeForm] = useState({ employeeNumber: '', firstName: '', lastName: '', address: '', position: '', telephone: '', gender: 'Male', hiredDate: '', departmentCode: '' });
  const [departmentForm, setDepartmentForm] = useState({ departmentCode: '', departmentName: '' });
  const [salaryForm, setSalaryForm] = useState({ employeeNumber: '', departmentCode: '', grossSalary: '', totalDeduction: '', netSalary: '', monthOfPayment: '' });

  const loadData = async () => {
    const [empRes, depRes, salRes, repRes] = await Promise.all([
      api.get('/employees'),
      api.get('/departments'),
      api.get('/salaries'),
      api.get('/reports'),
    ]);
    setEmployees(empRes.data);
    setDepartments(depRes.data);
    setSalaries(salRes.data);
    setReports(repRes.data);
  };

  useEffect(() => { loadData(); }, []);

  const signup = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/signup', signupForm);
      if (res.data.success) {
        setSignedUp(true);
        setMessage('Account created successfully!');
        await loadData();
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Signup failed. Please try again.');
    }
  };

  const saveEmployee = async (e) => {
    e.preventDefault();
    await api.post('/employees', employeeForm);
    setMessage('Employee saved.');
    setEmployeeForm({ employeeNumber: '', firstName: '', lastName: '', address: '', position: '', telephone: '', gender: 'Male', hiredDate: '', departmentCode: '' });
    await loadData();
  };

  const saveDepartment = async (e) => {
    e.preventDefault();
    await api.post('/departments', departmentForm);
    setMessage('Department saved.');
    setDepartmentForm({ departmentCode: '', departmentName: '' });
    await loadData();
  };

  const saveSalary = async (e) => {
    e.preventDefault();
    await api.post('/salaries', salaryForm);
    setMessage('Salary saved.');
    setSalaryForm({ employeeNumber: '', departmentCode: '', grossSalary: '', totalDeduction: '', netSalary: '', monthOfPayment: '' });
    await loadData();
  };

  if (!signedUp) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-100 to-slate-200 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <h2 className="mb-2 text-2xl font-bold text-slate-900">Create Account</h2>
          <p className="mb-4 text-sm text-slate-600">Sign up for EPMS</p>

          <form onSubmit={signup} className="space-y-4">
            <input className="w-full rounded-lg border p-3" placeholder="Full Name" value={signupForm.fullName} onChange={(e) => setSignupForm({ ...signupForm, fullName: e.target.value })} required />
            <input type="email" className="w-full rounded-lg border p-3" placeholder="Email" value={signupForm.email} onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })} required />
            <input type="password" className="w-full rounded-lg border p-3" placeholder="Password" value={signupForm.password} onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })} required />
            <button type="submit" className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700">Sign Up</button>
          </form>
          {message && <p className="mt-3 text-sm text-red-600">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <nav className="bg-slate-900 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-bold">PayMaster EPMS</h1>
            <p className="text-xs text-slate-300">Employee Payroll Management System</p>
          </div>
          <div className="flex gap-2">
            {['employee','department','salary','reports'].map((item) => (
              <button key={item} onClick={() => setPage(item)} className={`rounded-md px-3 py-2 text-sm font-semibold ${page === item ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>{item.charAt(0).toUpperCase() + item.slice(1)}</button>
            ))}
          </div>
        </div>
      </nav>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 md:flex-row">
        <aside className="w-full rounded-xl bg-white p-4 shadow md:w-64">
          <h2 className="mb-3 text-lg font-bold">Menu</h2>
          <div className="flex flex-col gap-2">
            {['employee','department','salary','reports'].map((item) => (
              <button key={item} onClick={() => setPage(item)} className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold ${page === item ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 hover:bg-slate-50'}`}>{item.charAt(0).toUpperCase() + item.slice(1)}</button>
            ))}
          </div>
        </aside>
        <main className="flex-1 rounded-xl bg-white p-4 shadow">
          {message && <div className="mb-3 rounded bg-green-50 p-2 text-green-700">{message}</div>}
          {page === 'employee' && (
            <div>
              <h2 className="text-2xl font-bold">Employee Management</h2>
              <p className="mb-4 text-sm text-slate-500">Add employee records and link them with departments.</p>
              <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                <form onSubmit={saveEmployee} className="space-y-3 rounded-xl border p-4">
                  <input className="w-full rounded border p-2" placeholder="Employee Number" value={employeeForm.employeeNumber} onChange={(e) => setEmployeeForm({...employeeForm, employeeNumber: e.target.value})} />
                  <input className="w-full rounded border p-2" placeholder="First Name" value={employeeForm.firstName} onChange={(e) => setEmployeeForm({...employeeForm, firstName: e.target.value})} />
                  <input className="w-full rounded border p-2" placeholder="Last Name" value={employeeForm.lastName} onChange={(e) => setEmployeeForm({...employeeForm, lastName: e.target.value})} />
                  <input className="w-full rounded border p-2" placeholder="Address" value={employeeForm.address} onChange={(e) => setEmployeeForm({...employeeForm, address: e.target.value})} />
                  <input className="w-full rounded border p-2" placeholder="Position" value={employeeForm.position} onChange={(e) => setEmployeeForm({...employeeForm, position: e.target.value})} />
                  <input className="w-full rounded border p-2" placeholder="Telephone" value={employeeForm.telephone} onChange={(e) => setEmployeeForm({...employeeForm, telephone: e.target.value})} />
                  <select className="w-full rounded border p-2" value={employeeForm.gender} onChange={(e) => setEmployeeForm({...employeeForm, gender: e.target.value})}><option>Male</option><option>Female</option></select>
                  <input type="date" className="w-full rounded border p-2" value={employeeForm.hiredDate} onChange={(e) => setEmployeeForm({...employeeForm, hiredDate: e.target.value})} />
                  <select className="w-full rounded border p-2" value={employeeForm.departmentCode} onChange={(e) => setEmployeeForm({...employeeForm, departmentCode: e.target.value})}><option value="">Select Department</option>{departments.map((d) => <option key={d.departmentCode} value={d.departmentCode}>{d.departmentName}</option>)}</select>
                  <button type="submit" className="w-full rounded bg-blue-600 p-2 text-white hover:bg-blue-700">Save Employee</button>
                </form>
                <div className="rounded-xl border p-4"><h3 className="mb-2 font-semibold">Employee Records</h3><div className="overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="bg-slate-100 text-left"><th className="p-2">Employee No.</th><th className="p-2">Name</th><th className="p-2">Position</th><th className="p-2">Department</th></tr></thead><tbody>{employees.map((e) => <tr key={e.employeeNumber} className="border-t"><td className="p-2">{e.employeeNumber}</td><td className="p-2">{e.firstName} {e.lastName}</td><td className="p-2">{e.position}</td><td className="p-2">{e.departmentCode}</td></tr>)}</tbody></table></div></div>
              </div>
            </div>
          )}
          {page === 'department' && (
            <div>
              <h2 className="text-2xl font-bold">Department Management</h2>
              <p className="mb-4 text-sm text-slate-500">Register departments for payroll processing.</p>
              <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                <form onSubmit={saveDepartment} className="space-y-3 rounded-xl border p-4">
                  <input className="w-full rounded border p-2" placeholder="Department Code" value={departmentForm.departmentCode} onChange={(e) => setDepartmentForm({...departmentForm, departmentCode: e.target.value})} />
                  <input className="w-full rounded border p-2" placeholder="Department Name" value={departmentForm.departmentName} onChange={(e) => setDepartmentForm({...departmentForm, departmentName: e.target.value})} />
                  <button type="submit" className="w-full rounded bg-blue-600 p-2 text-white hover:bg-blue-700">Save Department</button>
                </form>
                <div className="rounded-xl border p-4"><h3 className="mb-2 font-semibold">Department List</h3><div className="overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="bg-slate-100 text-left"><th className="p-2">Code</th><th className="p-2">Name</th></tr></thead><tbody>{departments.map((d) => <tr key={d.departmentCode} className="border-t"><td className="p-2">{d.departmentCode}</td><td className="p-2">{d.departmentName}</td></tr>)}</tbody></table></div></div>
              </div>
            </div>
          )}
          {page === 'salary' && (
            <div>
              <h2 className="text-2xl font-bold">Salary Management</h2>
              <p className="mb-4 text-sm text-slate-500">Insert and manage salary records.</p>
              <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
                <form onSubmit={saveSalary} className="space-y-3 rounded-xl border p-4">
                  <select className="w-full rounded border p-2" value={salaryForm.employeeNumber} onChange={(e) => setSalaryForm({...salaryForm, employeeNumber: e.target.value})}><option value="">Select Employee</option>{employees.map((e) => <option key={e.employeeNumber} value={e.employeeNumber}>{e.firstName} {e.lastName}</option>)}</select>
                  <select className="w-full rounded border p-2" value={salaryForm.departmentCode} onChange={(e) => setSalaryForm({...salaryForm, departmentCode: e.target.value})}><option value="">Select Department</option>{departments.map((d) => <option key={d.departmentCode} value={d.departmentCode}>{d.departmentName}</option>)}</select>
                  <input type="number" className="w-full rounded border p-2" placeholder="Gross Salary" value={salaryForm.grossSalary} onChange={(e) => setSalaryForm({...salaryForm, grossSalary: e.target.value})} />
                  <input type="number" className="w-full rounded border p-2" placeholder="Total Deduction" value={salaryForm.totalDeduction} onChange={(e) => setSalaryForm({...salaryForm, totalDeduction: e.target.value})} />
                  <input type="number" className="w-full rounded border p-2" placeholder="Net Salary" value={salaryForm.netSalary} onChange={(e) => setSalaryForm({...salaryForm, netSalary: e.target.value})} />
                  <input className="w-full rounded border p-2" placeholder="Month of Payment" value={salaryForm.monthOfPayment} onChange={(e) => setSalaryForm({...salaryForm, monthOfPayment: e.target.value})} />
                  <button type="submit" className="w-full rounded bg-blue-600 p-2 text-white hover:bg-blue-700">Save Salary</button>
                </form>
                <div className="rounded-xl border p-4"><h3 className="mb-2 font-semibold">Salary Records</h3><div className="overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="bg-slate-100 text-left"><th className="p-2">Employee</th><th className="p-2">Department</th><th className="p-2">Gross</th><th className="p-2">Deduction</th><th className="p-2">Net</th><th className="p-2">Month</th></tr></thead><tbody>{salaries.map((item) => <tr key={item.id} className="border-t"><td className="p-2">{item.firstName} {item.lastName}</td><td className="p-2">{item.departmentName}</td><td className="p-2">{item.grossSalary}</td><td className="p-2">{item.totalDeduction}</td><td className="p-2">{item.netSalary}</td><td className="p-2">{item.monthOfPayment}</td></tr>)}</tbody></table></div></div>
              </div>
            </div>
          )}
          {page === 'reports' && (
            <div>
              <h2 className="text-2xl font-bold">Reports</h2>
              <p className="mb-4 text-sm text-slate-500">Summary reports for employee, department and salary data.</p>
              {reports ? <><div className="grid gap-4 md:grid-cols-3">{[['Employees', reports.employees.total], ['Departments', reports.departments.total], ['Salary Records', reports.salaries.total]].map(([label, value]) => <div key={label} className="rounded-xl border bg-slate-50 p-4"><p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-bold">{value}</p></div>)}</div><div className="mt-6 rounded-xl border p-4"><h3 className="mb-2 font-semibold">Monthly Net Salary Summary</h3><div className="overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="bg-slate-100 text-left"><th className="p-2">Month</th><th className="p-2">Total Net Salary</th></tr></thead><tbody>{reports.monthly.map((row) => <tr key={row.monthOfPayment} className="border-t"><td className="p-2">{row.monthOfPayment}</td><td className="p-2">{Number(row.total).toFixed(2)}</td></tr>)}</tbody></table></div></div></> : <p>Loading reports...</p>}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
