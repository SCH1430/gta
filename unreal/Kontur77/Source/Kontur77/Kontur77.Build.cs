using UnrealBuildTool;

public class Kontur77 : ModuleRules
{
    public Kontur77(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicDependencyModuleNames.AddRange(new[] {
            "Core", "CoreUObject", "Engine", "InputCore", "Json"
        });
    }
}
