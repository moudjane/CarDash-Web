# --- Build ---
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -q dependency:go-offline
COPY src src
RUN ./mvnw -q package -DskipTests && cp target/*.jar app.jar

# --- Run ---
FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system --no-create-home cardash
COPY --from=build /app/app.jar app.jar
USER cardash
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
