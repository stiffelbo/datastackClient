import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
//Components
import PrivateRoute from './components/PrivateRoute';
import MainLayout from './components/MainLayout';
//Pages
import Home from './pages/home/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Migrations from './pages/migrations/Migrations';
import Users from './pages/users/Users';
import Pages from './pages/pages/Pages';
import PagesAccess from './pages/pagesaccess/PagesAccess';
import Employees from './pages/employees/Employees';
import Structures from './pages/structures/Structures';
import Clockify from './pages/clockify/Clockify';
import Salaries from './pages/salaries/Salaries';
import Costs from './pages/costs/Costs';
import DepartmentsCostsRaw from './pages/departmentsCostsRaw/DepartmentsCostsRaw';
import DepartmentsCosts from './pages/departmentsCosts/DepartmentsCosts';
import Periods from './pages/periods/Periods';
import Contractor from './pages/contractor/Contractor';
import Processes from './pages/processes/Processes';
import Tools from './pages/tools/Tools';
import ProcessesMachines from './pages/processesMachines/ProcessesMachines';
import ProcessesResources from './pages/processesResources/ProcessesResources';
import ProcessesUsers from './pages/processesUsers/ProcessesUsers';
import Resources from './pages/resources/Resources';
import Machines from './pages/machines/Machines';
import PriceLists from './pages/pricelists/PriceLists';
import Ennoblings from './pages/ennoblings/Ennoblings';
import ProductDefinitions from './pages/productDefinitions/ProductDefinitions';
import Product from './pages/product/Product';
import ProductOrder from './pages/productOrder/ProductOrder';
import ProductOrderProduction from './pages/productOrderProduction/ProductOrderProduction';
import Numismatics from './pages/numismatics/Numismatics';
import NumismaticAccessories from './pages/numismaticAccessories/NumismaticAccessories';
import QC from './pages/qc/QC';
import QCTypes from './pages/qcTypes/QCTypes';
import Locations from './pages/locations/Locations';
import JiraIssue from './pages/jiraIssue/JiraIssue';
import JiraIssueHistory from './pages/jiraIssue/JiraIssueHistory';
import JiraIssueGroups from './pages/jiraIssueGroups/JiraIssueGroups';
import JiraIssueDirectPurchase from './pages/jiraIssueDirectPurchase/JiraIssueDirectPurchase';
import JiraIssueMachineUsageLog from './pages/jiraIssueMachineUsageLog/JiraIssueMachineUsageLog';
import JiraIssueResourceUsageLog from './pages/jiraIssueResourceUsageLog/JiraIssueResourceUsageLog';
import JiraIssueOperationLog from './pages/jiraIssueOperationLog/JiraIssueOperationLog';
import JiraIssueProductionOutputLog from './pages/jiraIssueProductionOutputLog/JiraIssueProductionOutputLog';
import JiraIssueProductionTasks from './pages/jiraIssueProductionTasks/JiraIssueProductionTasks';
import SynqWithJira from './pages/synqWithJira/SynqWithJira';
import ItAssetsTypes from './pages/itAssetsTypes/ItAssetsTypes';
import ItAssets from './pages/itAssets/ItAssets';
import ItAssetsShifts from './pages/itAssetsShifts/ItAssetsShifts';
import RCPEmployees from './pages/rcpEmployees/RCPEmployees';

import OnGoingProduction from './pages/projects/onGoingReport';
import ProductOrderTools from './pages/productOrder/ProductOrderTools';

//WH
import WhDefinitions from './pages/whDefinitions/WhDefinitions';
import WhMaterialIndex from './pages/whMaterialIndex/WhMaterialIndex';
import WhShipping from './pages/whShipping/WhShipping';
import WhStockEntries from './pages/whStockEntries/WhStockEntries';
import WhStockRegistry from './pages/whStockRegistry/WhStockRegistry';
import WhShifts from './pages/WhShifts/WhShifts';
import WhInventoryOperations from './pages/whInventoryOperations/WhInventoryOperations';
import WhDocuments from './pages/WhDocuments/WhDocuments';
import Incoming from './pages/whIncoming/Incoming';
import Outgoing from './pages/whOutgoing/Outgoing';

import UserDashboard from './components/user/UserDashboard';
import UserLogForm from './pages/users/UserLogForm';
import NotFound from './pages/NotFound';
import Sys from './pages/sys/Sys';
import CostsParser from './pages/costsParser/CostsParser';

//DevOnly
import ToolsTypes from './pages/toolsTypes/ToolsTypes';
import Production from './pages/production/Production';
import Board from './pages/board/Board';
import Activity from './pages/activity/Activity';

const App = () => (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route
        path="/"
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Home />} />
                
        <Route path="ongoingproduction" element={<OnGoingProduction />} />
        <Route path="board" element={<Board />} />
        <Route path="activity" element={<Activity />} />
        
        <Route path="productordertools/:id/:tab" element={<ProductOrderTools />} />
        <Route path="productordertools/:id" element={<ProductOrderTools />} />
        <Route path="productordertools" element={<ProductOrderTools />} />
        
        <Route path="sys" element={<Sys />} />
        <Route path="synq" element={<SynqWithJira />} />
        <Route path="costsparser" element={<CostsParser />} />
        <Route path="production" element={<Production />} />
        <Route path="clockify" element={<Clockify />} />
        <Route path="salaries" element={<Salaries />} />
        
        <Route path="jiraissuegroups" element={<JiraIssueGroups />} />
        <Route path="jiraissuedirectpurchase" element={<JiraIssueDirectPurchase />} />
        <Route path="jiraissuemachineusagelog" element={<JiraIssueMachineUsageLog />} />

        <Route path="rcpemployees/:id/:tab" element={<RCPEmployees />} />
        <Route path="rcpemployees/:id" element={<RCPEmployees />} />
        <Route path="rcpemployees" element={<RCPEmployees />} />

        <Route path="jiraissueresourcesusagelog/:id/:tab" element={<JiraIssueResourceUsageLog />} />
        <Route path="jiraissueresourcesusagelog/:id" element={<JiraIssueResourceUsageLog />} />
        <Route path="jiraissueresourcesusagelog" element={<JiraIssueResourceUsageLog />} />

        <Route path="jiraissueoperationlog/:id/:tab" element={<JiraIssueOperationLog />} />
        <Route path="jiraissueoperationlog/:id" element={<JiraIssueOperationLog />} />
        <Route path="jiraissueoperationlog" element={<JiraIssueOperationLog />} />
       
        <Route path="jiraissueproductiontasks/:id/:tab" element={<JiraIssueProductionTasks />} />
        <Route path="jiraissueproductiontasks/:id" element={<JiraIssueProductionTasks />} />
        <Route path="jiraissueproductiontasks" element={<JiraIssueProductionTasks />} />

        <Route path="jiraissueproductionoutputlog" element={<JiraIssueProductionOutputLog />} />
        <Route path="deptcosts" element={<Costs />} />
        <Route path="departmentscostsraw" element={<DepartmentsCostsRaw />} />
        <Route path="departmentscosts" element={<DepartmentsCosts />} />

        <Route path="migrations" element={<Migrations />} />

        <Route path="pagesaccess/:id/:tab" element={<PagesAccess />} />
        <Route path="pagesaccess/:id" element={<PagesAccess />} />
        <Route path="pagesaccess" element={<PagesAccess />} />
        
        <Route path="pages/:id/:tab" element={<Pages />} />
        <Route path="pages/:id" element={<Pages />} />
        <Route path="pages" element={<Pages />} />

        <Route path="periods/:id/:tab" element={<Periods />} />
        <Route path="periods/:id" element={<Periods />} />
        <Route path="periods" element={<Periods />} />

        <Route path="users/:id/:tab" element={<Users />} />
        <Route path="users/:id" element={<Users />} />
        <Route path="users" element={<Users />} />

        <Route path="structures/:id/:tab" element={<Structures />} />
        <Route path="structures/:id" element={<Structures />} />
        <Route path="structures" element={<Structures />} />
        
        <Route path="employees/:id/:tab" element={<Employees />} />
        <Route path="employees/:id" element={<Employees />} />
        <Route path="employees" element={<Employees />} />

        <Route path="jiraissuehistory/:id/:tab" element={<JiraIssueHistory />} />
        <Route path="jiraissuehistory/:id" element={<JiraIssueHistory />} />
        <Route path="jiraissuehistory" element={<JiraIssueHistory />} />    

        <Route path="jiraissue/:id/:tab" element={<JiraIssue />} />
        <Route path="jiraissue/:id" element={<JiraIssue />} />
        <Route path="jiraissue" element={<JiraIssue />} />    
  
        <Route path="contractor/:id/:tab" element={<Contractor />} />
        <Route path="contractor/:id" element={<Contractor />} />
        <Route path="contractor" element={<Contractor />} />
        
        <Route path="locations/:id/:tab" element={<Locations />} />
        <Route path="locations/:id" element={<Locations />} />
        <Route path="locations" element={<Locations />} />

        <Route path="toolstypes/:id/:tab" element={<ToolsTypes />} />
        <Route path="toolstypes/:id" element={<ToolsTypes />} />
        <Route path="toolstypes" element={<ToolsTypes />} />

        <Route path="pricelists/:id/:tab" element={<PriceLists />} />
        <Route path="pricelists/:id" element={<PriceLists />} />
        <Route path="pricelists" element={<PriceLists />} />

        <Route path="ennoblings/:id/:tab" element={<Ennoblings />} />
        <Route path="ennoblings/:id" element={<Ennoblings />} />
        <Route path="ennoblings" element={<Ennoblings />} />

        <Route path="productdefinitions/:id/:tab" element={<ProductDefinitions />} />
        <Route path="productdefinitions/:id" element={<ProductDefinitions />} />
        <Route path="productdefinitions" element={<ProductDefinitions />} />

        <Route path="productorder/:id/:tab" element={<ProductOrder />} />
        <Route path="productorder/:id" element={<ProductOrder />} />
        <Route path="productorder" element={<ProductOrder />} />

        <Route path="productorderproduction/:id/:tab" element={<ProductOrderProduction />} />
        <Route path="productorderproduction/:id" element={<ProductOrderProduction />} />
        <Route path="productorderproduction" element={<ProductOrderProduction />} />

        <Route path="product/:id/:tab" element={<Product />} />
        <Route path="product/:id" element={<Product />} />
        <Route path="product" element={<Product />} />

        <Route path="qctypes/:id/:tab" element={<QCTypes />} />
        <Route path="qctypes/:id" element={<QCTypes />} />
        <Route path="qctypes" element={<QCTypes />} />

        <Route path="qcdefects/:id/:tab" element={<QC />} />
        <Route path="qcdefects/:id" element={<QC />} />
        <Route path="qcdefects" element={<QC />} />

        <Route path="numismaticaccessories/:id/:tab" element={<NumismaticAccessories />} />
        <Route path="numismaticaccessories/:id" element={<NumismaticAccessories />} />
        <Route path="numismaticaccessories" element={<NumismaticAccessories />} />
        
        <Route path="numismatics/:id/:tab" element={<Numismatics />} />
        <Route path="numismatics/:id" element={<Numismatics />} />
        <Route path="numismatics" element={<Numismatics />} />

        <Route path="tools/:id/:tab" element={<Tools />} />
        <Route path="tools/:id" element={<Tools />} />
        <Route path="tools" element={<Tools />} />

        <Route path="machines/:id/:tab" element={<Machines />} />
        <Route path="machines/:id" element={<Machines />} />
        <Route path="machines" element={<Machines />} />

        <Route path="processes/:id/:tab" element={<Processes />} />
        <Route path="processes/:id" element={<Processes />} />
        <Route path="processes" element={<Processes />} />

        <Route path="resources/:id/:tab" element={<Resources />} />
        <Route path="resources/:id" element={<Resources />} />
        <Route path="resources" element={<Resources />} />

        <Route path="processesresources" element={<ProcessesResources />} />
        <Route path="processesmachines" element={<ProcessesMachines />} />
        <Route path="processesusers" element={<ProcessesUsers />} />

        <Route path="itassetstypes" element={<ItAssetsTypes />} />

        <Route path="itassestsshifts" element={<ItAssetsShifts />} />

        <Route path="itassets/:id/:tab" element={<ItAssets />} />
        <Route path="itassets/:id" element={<ItAssets />} />
        <Route path="itassets" element={<ItAssets />} />

        <Route path="whdefinitions" element={<WhDefinitions />} />
        <Route path="whmaterialindex" element={<WhMaterialIndex />} />

        <Route path="whshipping/:id/:tab" element={<WhShipping />} />
        <Route path="whshipping/:id" element={<WhShipping />} />
        <Route path="whshipping" element={<WhShipping />} />
        
        <Route path="whinventoryoperations/:id/:tab" element={<WhInventoryOperations />} />
        <Route path="whinventoryoperations/:id" element={<WhInventoryOperations />} />
        <Route path="whinventoryoperations" element={<WhInventoryOperations />} />

        <Route path="whstockentries/:id/:tab" element={<WhStockEntries />} />
        <Route path="whstockentries/:id" element={<WhStockEntries />} />
        <Route path="whstockentries" element={<WhStockEntries />} />
        
        <Route path="whstockregistry/:id/:tab" element={<WhStockRegistry />} />
        <Route path="whstockregistry/:id" element={<WhStockRegistry />} />
        <Route path="whstockregistry" element={<WhStockRegistry />} />
        
        <Route path="whshifts" element={<WhShifts />} />
        <Route path="whdocuments" element={<WhDocuments />} />
        <Route path="whincoming" element={<Incoming />} />
        <Route path="whoutgoing" element={<Outgoing />} />

        <Route path="userdashboard" element={<UserDashboard />} />
        <Route path="userlogform" element={<UserLogForm />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
);

export default App;
