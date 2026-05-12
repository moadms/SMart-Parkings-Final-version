package com.smartparking.backend.config;

import com.smartparking.backend.soap.impl.ParkingWebServiceImpl;
import jakarta.xml.ws.Endpoint;
import org.apache.cxf.Bus;
import org.apache.cxf.jaxws.EndpointImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SoapConfig {

    private final Bus bus;
    private final ParkingWebServiceImpl parkingWebService;

    public SoapConfig(Bus bus, ParkingWebServiceImpl parkingWebService) {
        this.bus = bus;
        this.parkingWebService = parkingWebService;
    }

    @Bean
    public Endpoint parkingEndpoint() {

        EndpointImpl endpoint = new EndpointImpl(bus, parkingWebService);

        endpoint.publish("/ParkingWebService");

        System.out.println("✅ SOAP Service démarré");

        return endpoint;
    }
}

