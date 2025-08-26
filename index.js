VSS.require(["VSS/Controls", "VSS/Controls/Combos", "VSS/Controls/TreeView","TFS/WorkItemTracking/Services"], function(Controls, Combos, TreeView,workItemServices) {
 
// Log extension loading
console.log("[Extension] Initializing...");

  function getWorkItemFormService() {
        return workItemServices.WorkItemFormService.getService();
  }
 
//Declaring service variable
let workItemFormService;

VSS.register(VSS.getContribution().id, function () {
        console.log("[Extension] Contribution registered.");
        return {  
            async onLoaded() {
                try {
                    
                    const severity = await workItemFormService.getFieldValue("Microsoft.VSTS.Common.Severity");
                    const impact = await workItemFormService.getFieldValue("Custom.Impact");
                    
                    console.log("Loaded values:", { severity, impact });
                    
                    const priority = calculatePriority(severity, impact);
                    if (priority !== null) {
                        await workItemFormService.setFieldValue("Custom.CalculatedPriority", priority);
                        console.log(`Priority set to ${priority}`);
                    }
                } catch (error) {
                    console.error("Error in onLoaded:", error);
                }
            },

            async onFieldChanged(fieldChangedArgs) {
                try {
                    if (fieldChangedArgs.changedFields["Microsoft.VSTS.Common.Severity"] ||
                        fieldChangedArgs.changedFields["Custom.Impact"]) {
                        
                        const severity = await workItemFormService.getFieldValue("Microsoft.VSTS.Common.Severity");
                        const impact = await workItemFormService.getFieldValue("Custom.Impact");
                        
                        console.log("Changed values:", { severity, impact });
                        
                        const priority = calculatePriority(severity, impact);
                        if (priority !== null) {
                            await workItemFormService.setFieldValue("Custom.CalculatedPriority", priority);
                            console.log(`Priority updated to ${priority}`);
                        }
                    }
                } catch (error) {
                    console.error("Error in onFieldChanged:", error);
                }
            }
        };
    });
    VSS.notifyLoadSucceeded();
});

function calculatePriority(severity, impact) {
    if (!severity || !impact) {
        console.log("Missing required fields:", { severity, impact });
        return null;
    }

    // Sev 1 - Critical
    if (severity.includes("Sev 1 - Critical")) {
        if (impact.includes("1 - Very High")) return "P1";
        if (impact.includes("2 - High") || impact.includes("3 - Medium")) return "P2";
        if (impact.includes("4 - Low")) return "P3";
    }

    // Sev 2 - High
    if (severity.includes("Sev 2 - High")) {
        if (impact.includes("1 - Very High")) return "P2";
        if (impact.includes("2 - High")) return "P2";
        if (impact.includes("3 - Medium") || impact.includes("4 - Low")) return "P3";
    }

    // Sev 3 - Medium
    if (severity.includes("Sev 3 - Medium")) {
        if (impact.includes("1 - Very High")) return "P2";
        if (impact.includes("2 - High") || impact.includes("3 - Medium")) return "P3";
        if (impact.includes("4 - Low")) return "P4";
    }

    // Sev 4 - Low
    if (severity.includes("Sev 4 - Low")) {
        if (impact.includes("1 - Very High") || impact.includes("2 - High")) return "P3";
        if (impact.includes("3 - Medium") || impact.includes("4 - Low")) return "P4";
    }

    return "P4"; // default fallback priority
}
