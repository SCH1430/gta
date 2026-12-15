using UnrealBuildTool;

public class Kontur77Target : TargetRules
{
    public Kontur77Target(TargetInfo target) : base(target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V8;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
        ExtraModuleNames.Add("Kontur77");
    }
}
