# Milan Cermak | The Economics of Winning
# Reproduce the core models from the final research dataset in base R.
mlb <- read.csv("data/team_seasons.csv")
stopifnot(nrow(mlb) == 300, length(unique(mlb$Franchise)) == 30,
          length(unique(mlb$Season)) == 10, !2020 %in% mlb$Season)
linear_model <- lm(Win_Pct ~ Relative_Payroll, data = mlb)
log_model <- lm(Win_Pct ~ Log_Payroll, data = mlb)
print(summary(linear_model))
print(summary(log_model))
print(AIC(linear_model, log_model))
mlb$Recalculated_Expected_Wins <- predict(linear_model) * mlb$Games
mlb$Recalculated_WAFE <- mlb$Wins - mlb$Recalculated_Expected_Wins
mlb$Recalculated_CEI <- mlb$Wins / mlb$Recalculated_Expected_Wins
stopifnot(max(abs(mlb$Recalculated_WAFE - mlb$WAFE)) < 1e-6)
franchise <- aggregate(cbind(Relative_Payroll, Win_Pct, Payroll, Wins,
                             Recalculated_WAFE, Recalculated_CEI) ~ Franchise,
                        data = mlb, FUN = mean)
franchise <- franchise[order(franchise$Relative_Payroll), ]
franchise$Payroll_Group <- factor(rep(c("Low", "Medium", "High"), each = 10))
anova_model <- aov(Win_Pct ~ Payroll_Group, data = franchise)
print(summary(anova_model))
print(TukeyHSD(anova_model))
print(shapiro.test(residuals(anova_model)))
print(oneway.test(Win_Pct ~ Payroll_Group, data = franchise))
print(franchise[order(-franchise$Recalculated_WAFE), ])
# Historical lowest wildcard thresholds, as recorded in the final report.
wildcard <- mean(c(89,87,85,87,97,91,96,89,92,90,86,87,89,84,86,89,87,83,84,88))
chicago <- subset(mlb, Franchise == "Chicago White Sox" & Season == 2026)
added <- seq(0, 300e6, by = 10e6)
scenario_payroll <- chicago$Payroll + added
expected <- predict(linear_model, newdata = data.frame(
  Relative_Payroll = scenario_payroll / chicago$League_Avg_Payroll)) * 162
print(data.frame(Added_Millions = added / 1e6,
                 Payroll_Millions = scenario_payroll / 1e6,
                 Expected_Wins = expected, Added_Wins = expected - expected[1],
                 Gap_To_Wildcard = expected - wildcard))
