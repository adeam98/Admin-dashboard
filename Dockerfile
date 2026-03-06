# Stage 1: Build the project
FROM gradle:8.8-jdk17 AS build
WORKDIR /spring-boot-microservices

# Copy gradle files first (for caching)
COPY settings.gradle gradlew gradle /spring-boot-microservices/
COPY gradle-wrapper.jar /spring-boot-microservices/gradle/wrapper/
COPY build.gradle /spring-boot-microservices/
RUN gradle wrapper

# Copy the rest of the project
COPY . /spring-boot-microservices/

# Build the JAR (skip tests for faster build)
RUN gradle clean assemble -x test

# Stage 2: Run the application
FROM eclipse-temurin:17-jdk-alpine
WORKDIR /app

# Copy the built JAR from the build stage
COPY --from=build /spring-boot-microservices/build/libs/*.jar /app/

# Expose ports (adjust if needed per service)
EXPOSE 8761 8088 8081 8082 8083 8090

# Start the service
ENTRYPOINT ["java", "-jar", "/app/*.jar"]