
import { useDatabaseLinkRefresh } from "./useDatabaseLinkRefresh";
import { useDatabaseLinkSaver } from "./useDatabaseLinkSaver";
import { useLinkAnalysisHandler } from "./useLinkAnalysisHandler";

export const useLinkDatabaseOperations = () => {
  const { refreshLinksFromDatabase } = useDatabaseLinkRefresh();
  const { saveNewLinkToDatabase } = useDatabaseLinkSaver();
  const { handleCheckLink } = useLinkAnalysisHandler();

  return {
    refreshLinksFromDatabase,
    saveNewLinkToDatabase,
    handleCheckLink
  };
};
