# Image d'execution Java 21 (le jar est construit avant avec build-all.ps1)
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
