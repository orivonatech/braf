import {Navigate,useLocation} from 'react-router-dom';
import {useAdmin} from '@/hooks/useAdmin';
import {legacyAdminPath} from '@/lib/workspaceRoutes';
export default function WorkspaceRoute({admin,children}:{admin:boolean;children:React.ReactNode}){
 const role=useAdmin(),location=useLocation();
 if(role.loading)return <div role="status" className="min-h-screen grid place-items-center text-sm text-muted-foreground">Opening workspace…</div>;
 if(admin&&!role.isAdmin)return <Navigate replace to="/dashboard"/>;
 if(!admin&&role.isAdmin)return <Navigate replace to={legacyAdminPath(location.search)}/>;
 return <>{children}</>;
}
