package com.education.edutrack.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.mongo.MongoProperties;

import static org.junit.jupiter.api.Assertions.assertEquals;

class MongoDatabaseConfigTest {

    @Test
    void fallsBackToConfiguredDatabaseWhenUriOmitsDatabaseName() {
        MongoProperties props = new MongoProperties();
        props.setUri("mongodb+srv://user:pass@cluster0.example.mongodb.net/");
        props.setDatabase("eduTrackDB");

        assertEquals("eduTrackDB", props.getMongoClientDatabase());
    }

    @Test
    void usesDatabaseFallbackWhenUriIncludesQueryParamsWithoutPath() {
        MongoProperties props = new MongoProperties();
        props.setUri("mongodb+srv://user:pass@cluster0.example.mongodb.net/?retryWrites=true&w=majority");
        props.setDatabase("eduTrackDB");

        assertEquals("eduTrackDB", props.getMongoClientDatabase());
    }
}
