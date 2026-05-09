# Use the official .NET 8 SDK image to build the app
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy the csproj file and restore dependencies
COPY ["MedicareIntelligence.csproj", "./"]
RUN dotnet restore "./MedicareIntelligence.csproj"

# Copy the remaining source code
COPY . .

# Build the project
RUN dotnet build "MedicareIntelligence.csproj" -c Release -o /app/build

# Publish the project
FROM build AS publish
RUN dotnet publish "MedicareIntelligence.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Use the official .NET 8 ASP.NET runtime image to run the app
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .

# Expose the port your app will run on
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

ENTRYPOINT ["dotnet", "MedicareIntelligence.dll"]
