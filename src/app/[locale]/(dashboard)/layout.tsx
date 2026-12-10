import BootstrapClient from '@components/bootstrap-client';
import NavMenu from '@components/nav-menu';
import Sidebar from '@components/sidebar';

import DashboardProviders from './providers';


export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProviders>
      <BootstrapClient />
      <div className="container-fluid">
        <NavMenu />

        <div className="container-fluid d-flex flex-row col-12">
          <div className="col-2">
            <Sidebar />
          </div>
          <div className="col-10 bg-body-tertiary rounded-3">
            {children}
          </div>
        </div>
      </div>
    </DashboardProviders>
  );
}