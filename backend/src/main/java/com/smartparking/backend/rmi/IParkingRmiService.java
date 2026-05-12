package com.smartparking.backend.rmi;

import com.smartparking.backend.rmi.dto.ParkingRmiResponse;
import java.rmi.Remote;
import java.rmi.RemoteException;
import java.util.List;


public interface IParkingRmiService extends Remote {

    /**
     * Liste tous les parkings via RMI.
     */
    List<ParkingRmiResponse> listerTous() throws RemoteException;

    /**
     * Trouve un parking par son ID via RMI.
     */
    ParkingRmiResponse trouverParId(Long id) throws RemoteException;

    /**
     * Liste les parkings avec places disponibles via RMI.
     */
    List<ParkingRmiResponse> listerDisponibles() throws RemoteException;

}
